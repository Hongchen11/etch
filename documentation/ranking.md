# Which memory comes first

`etch_search` and `etch search` rank by words, fused with meaning when the model is installed. `etch.search` then orders the best ten:

- A memory that rules distilled at `Stop` counts for a little less than one saved on purpose (`etch_save`, `etch save`, an import), because the rules are right about 3 times in 4. It is told apart by its session id (empty for `etch_save` and `etch save`, so no migration is needed). Ties never decide it: a distilled memory's word score is multiplied by 0.9 (fused scores lose 0.03) before the order is set, so at equal relevance the saved one comes first.
- Two preferences or decisions are about one subject when their titles share half their words, or when they share a title word, are near in meaning (without a model: share a real part of their words) and are each the closest to the other. Of such a pair the newer one comes first when its score is close to the older one, is always listed with it, and the older line says `(older than #id)`. Age alone never moves a memory that answers much better.

Search hits and session index lines show the agent that saved each memory after the day, `auto` first when a rule wrote it, e.g. `1970-01-02 auto codex`. `etch show` and `etch_context` name it too.

The session index lists an automatic memory as if it were a week older. It drops one that no search ever returned once it is 60 days older than the newest memory of the project, so a paused project keeps its index. Nothing is deleted and search still finds it.

`tools/meaning/dev` holds the development sets these rules are tuned on: `revisions.py` measures changed and look alike decisions, `crowded.py` a project whose memories share their words.

## Which sentences of a memory are shown

A reply holds at most 2400 bytes, so each memory is shown by the sentences that answer the question: those that share words with it, the one after them and, when the meaning model is installed, those close to it in meaning. The best hit is filled with whatever fits. The hits after it keep only their opening sentence and the sentences that answer, because agents report far more than they are asked about. `tools/meaning/dev/excerpts.py` measures it.
