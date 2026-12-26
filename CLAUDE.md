# Trenchcoat

`docs/systems/` says in plain words what everything in the game does, one file per subject. `docs/planning/` has what we want to build or fix next, one file per plan. Start with `docs/README.md`, then read only the files for the subject at hand before opening any code.

- When you change what something does, update its file in `docs/systems/` in the same piece of work.
- When something planned gets built, take it out of `docs/planning/`.
- Write these files for the person who designs the game, not for a programmer: what it does, when, what it costs, and what it doesn't do.
- `README.md` has how to run the game and how the code is organized. If you change the rules, raise `RULES_VERSION`.
