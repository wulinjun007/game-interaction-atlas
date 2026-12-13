"""Run the public synthetic fixture. Remote sends only the fixture-derived text."""
import argparse
import hashlib
import importlib.metadata
import json
import subprocess
import tempfile
import time
import urllib.request
from pathlib import Path
from typing import Literal, TypedDict

from pydantic import BaseModel

ROOT = Path(__file__).resolve().parents[1]


class Review(BaseModel):
    verdict: Literal["review"]
    evidence_ids: list[Literal["E1", "E2", "E3", "E4"]]
    unknown_visible: Literal[0]
    unknown_commits: Literal[1]
    reconciled_commits: Literal[1]
    action: Literal["query_original"]


def fixture():
    return json.loads(subprocess.check_output(
        ["node", "-e", "require('./review-fixture');console.log(JSON.stringify(ATLAS_FIXTURE));"], cwd=ROOT
    ))


def local(data):
    start = time.monotonic()
    prompt = ("Extract the values explicitly supported by the synthetic evidence. "
              "Include all four evidence IDs exactly once in order. "
              "Return a single JSON object with the provided schema. Use verdict review and the action enum. "
              + json.dumps(data["evidence"], ensure_ascii=False))
    payload = {"model": ARGS.model, "messages": [{"role": "user", "content": prompt}],
               "stream": False, "think": False, "format": Review.model_json_schema(),
               "options": {"temperature": 0, "num_predict": 160}}
    req = urllib.request.Request("http://127.0.0.1:11434/api/chat", json.dumps(payload).encode(),
                                 {"Content-Type": "application/json"})
    with urllib.request.urlopen(req, timeout=60) as response:
        raw = json.load(response)
    review = Review.model_validate_json(raw["message"]["content"])
    assert review.evidence_ids == ["E1", "E2", "E3", "E4"]
    return review.model_dump(), {"model": raw["model"], "seconds": round(time.monotonic()-start, 3),
                                  "tokens": [raw.get("prompt_eval_count"), raw.get("eval_count")]}


def graph_trial(review, remote):
    from langgraph.checkpoint.memory import InMemorySaver
    from langgraph.graph import END, START, StateGraph
    from langgraph.types import Command, interrupt

    class State(TypedDict, total=False):
        review: dict
        decision: str
        artifact: str

    counts = {"extract": 0, "commit": 0}

    def extract(state):
        counts["extract"] += 1
        return {"review": review}

    def human(state):
        return {"decision": interrupt({"review": state["review"], "remote_review": remote})}

    def commit(state):
        counts["commit"] += 1
        return {"artifact": hashlib.sha256(json.dumps(state["review"], sort_keys=True).encode()).hexdigest()}

    build = StateGraph(State)
    build.add_node("extract", extract)
    build.add_node("human", human)
    build.add_node("commit", commit)
    build.add_edge(START, "extract")
    build.add_edge("extract", "human")
    build.add_conditional_edges("human", lambda s: "commit" if s["decision"] == "approve" else END)
    build.add_edge("commit", END)
    graph = build.compile(checkpointer=InMemorySaver())
    for i, decision in enumerate(["return", "approve"]):
        cfg = {"configurable": {"thread_id": str(i)}}
        pending = graph.invoke({}, cfg)
        assert pending["__interrupt__"] and graph.get_state(cfg).values["review"] == review
        result = graph.invoke(Command(resume=decision), cfg)
        assert result["decision"] == decision and ("artifact" in result) == (decision == "approve")
    assert counts == {"extract": 2, "commit": 1}
    return {"version": importlib.metadata.version("langgraph"), "node_counts": counts,
            "checkpoint": "in-memory only", "cases": ["human return", "approved resume"]}


def pydantic_trial(review):
    from pydantic_ai import Agent
    from pydantic_ai.models.test import TestModel

    agent = Agent(TestModel(custom_output_args=review), output_type=Review)
    output = agent.run_sync("Validate the fixture-derived handoff.").output
    assert output.model_dump() == review
    try:
        Review.model_validate({**review, "unknown_commits": 2})
    except ValueError:
        return {"version": importlib.metadata.version("pydantic-ai-slim"),
                "adapter": "TestModel (not a second LLM)", "invalid_duplicate_rejected": True}
    raise AssertionError("Duplicate submission passed")


def remote_review(data, review):
    start = time.monotonic()
    remote_input = json.dumps({"source": data["evidence"], "draft": review}, ensure_ascii=False)
    with tempfile.TemporaryDirectory(prefix="atlas-public-fixture-") as isolated:
        result = subprocess.run(
            ["codex", "exec", "--ignore-user-config", "--skip-git-repo-check", "--ephemeral",
             "-s", "read-only", "--json", "-C", isolated,
             "No tools or files. Validate this public synthetic fixture and draft. "
             "In one sentence report any contradiction, or say no contradiction: "+remote_input],
            capture_output=True, text=True, timeout=55, check=False)
    events = [json.loads(line) for line in result.stdout.splitlines() if line.startswith("{")]
    messages = [e["item"]["text"] for e in events if e.get("type") == "item.completed"
                and e.get("item", {}).get("type") == "agent_message"]
    return {"exit": result.returncode, "seconds": round(time.monotonic()-start, 3),
            "output": messages[-1] if messages else None,
            "usage": next((e.get("usage") for e in reversed(events) if e.get("type") == "turn.completed"), None)}


parser = argparse.ArgumentParser()
parser.add_argument("--mode", choices=["baseline", "langgraph", "pydantic", "all"], default="all")
parser.add_argument("--model", default="qwen3:4b")
parser.add_argument("--remote", action="store_true", help="Opt in to transmit the public fixture to Codex.")
ARGS = parser.parse_args()
data = fixture()
review, meta = local(data)
report = {"fixture": data["id"], "baseline": meta, "review": review, "human_edits": 0}
remote = None
if ARGS.remote:
    try:
        remote = remote_review(data, review)
    except subprocess.TimeoutExpired:
        remote = {"status": "timeout", "limit_seconds": 55}
    report["remote_review"] = remote
if ARGS.mode in ("langgraph", "all"):
    report["langgraph"] = graph_trial(review, remote)
if ARGS.mode in ("pydantic", "all"):
    report["pydantic"] = pydantic_trial(review)
print(json.dumps(report, ensure_ascii=False, indent=2))
