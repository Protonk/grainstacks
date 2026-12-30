"""Invite the frozen Mode Collapse player to one touch. No recordings or tunes."""
import json
from pathlib import Path
import sys

sys.path.insert(0, str(Path(__file__).resolve().parents[1]/'.neighbors/mode-collapse'))
from ambient.compose import preset
from ambient.ensemble import musician
from ambient.perform import perform

part = [45, 52, 50, 45, None, 43, 48, None, 50, 55, None, 52, 47, 48, None, 45]
plan = perform(preset("Cognitive Surrender"), seed=811, parts=["melody"], fidelity=1,
               tune={"key":"C", "tempo":150, "notes":[[i, 0.8, m] for i,m in enumerate(part) if m],
                     "chords":"Am | G | Dm | Am"})
p = musician(plan, seed=41, name="guest", plays="melody", reaction=.12,
             knows={"brush":1}, hears={"brush":{"latency":.04}},
             follows={"brush":{"phase":.32, "tempo":.068}})
for row in sys.stdin:
    t, catch = json.loads(row)
    if catch:
        p.observe({"who":"brush", "at":t/50})
    step = p.advance((t+1)/50)
    print(json.dumps([step["notes"], step["reactions"]]), flush=True)
