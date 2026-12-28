# Which memory comes first

`etch_search` and `etch search` rank by words, fused with meaning when the model is installed. `etch.search` then orders the best ten:

- A memory that rules distilled at `Stop` counts for a little less than one saved on purpose (`etch_save`, `etch save`, an import), because the rules are right about 3 times in 4. It is told apart by its session id, so no migration is needed.
- Two preferences or decisions are about one subject when their titles share half their words, or when they share a title word, are near in meaning (without a model: share a real part of their words) and are each the closest to the other. Of such a pair the newer one comes first when its score is close to the older one, is always listed with it, and the older line says `(older than #id)`. Age alone never moves a memory that answers much better.

The session index lists an automatic memory as if it were a week older. It drops one that no search ever returned once it is 60 days older than the newest memory of the project, so a paused project keeps its index. Nothing is deleted and search still finds it.

`tools/meaning/dev` holds the development sets these rules are tuned on: `revisions.py` measures changed and look alike decisions, `crowded.py` a project whose memories share their words.
