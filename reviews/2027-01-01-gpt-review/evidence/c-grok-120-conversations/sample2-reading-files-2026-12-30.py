import pickle, collections, random, re
D=pickle.load(open("chattable.pkl","rb"))
recs=D["recs"]
def stratum(r):
    if r["start_utc"] < "2025-01-01": return "pre-2025"
    if r["saved_files"]: return "saved"
    if r["user_turns"]==1: return "unsaved one-exchange"
    if r["opening_type"]!="post link (Explain this post)": return "unsaved own-prompt"
    return "unsaved multi-turn explain"
for r in recs: r["stratum"]=stratum(r)
print(collections.Counter(r["stratum"] for r in recs))
rng=random.Random(20261230)
plan={"saved":40,"unsaved multi-turn explain":25,"unsaved one-exchange":20,"unsaved own-prompt":15,"pre-2025":20}
sample=[]
for s,n in plan.items():
    pool=sorted([r for r in recs if r["stratum"]==s], key=lambda r:r["start_utc"])
    # spread over time: divide pool into n equal slices, pick one from each
    for i in range(n):
        lo=int(i*len(pool)/n); hi=int((i+1)*len(pool)/n)
        sample.append(rng.choice(pool[lo:hi]))
print("sample", len(sample), collections.Counter(r["stratum"] for r in sample))
sample.sort(key=lambda r:r["start_utc"])
for i,r in enumerate(sample): r["sid"]=i+1
pickle.dump(sample, open("sample120.pkl","wb"))
import os
os.makedirs("chat-sample-read", exist_ok=True)
chats=pickle.load(open("chats.pkl","rb"))
title=pickle.load(open("titles.pkl","rb"))
for r in sample:
    with open(f"chat-sample-read/C{r['sid']:03d}.txt","w") as f:
        f.write(f"C{r['sid']:03d} | {r['stratum']} | chat {r['chat_id']} | start {r['start_utc']} | user turns {r['user_turns']} | saved files: {r['saved_file_names']} | title: {title.get(r['chat_id'],('',))[0]}\n")
        k=0
        for m in chats[r["chat_id"]]:
            who=m["sender"]["name"]
            if who=="User": k+=1
            txt=m["message"]
            txt=re.sub(r"<grok:render.*?</grok:render>", "[cite]", txt, flags=re.S)
            lim = 2500 if who=="User" else 1200
            if len(txt)>lim: txt=txt[:lim]+f" [...{len(m['message'])} chars]"
            f.write(f"\n--- {who} {k if who=='User' else ''} {m['createdAt'][:16]}\n{txt}\n")
