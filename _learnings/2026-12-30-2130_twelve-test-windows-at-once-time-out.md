# Twelve browser windows at once are too many when another session is working

**Symptom:** 8 of 12 parallel page checks failed with `page.goto: Timeout 20000ms`, although the preview server answered in 26 ms.

**Cause:** the CPU was shared with another session (57 % busy before the test started). The day before, 11 to 14 windows at once had finished in 7 to 12 s.

**Fix:** batches of three or four. The same 12 checks passed in 64 s, 25 regression checks in 65 s.
