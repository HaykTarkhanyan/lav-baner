# sharp can set text with your own font files, but each file needs its own family name

**Symptom:** on the share images the description came out bold on some and medium on others, from the same code.

**Cause:** `sharp({ text: { fontfile, font } })` registers the file and then looks the font up *by name* among all registered ones. The 500 and 700 cuts were both called "Google Sans", so the result depended on which had been loaded first.

**Fix:** rename the cuts with fontTools (name ids 1, 4, 6: `LavBanerBold`, `LavBanerText`, `LavBanerBeads`) and ask for those names.

**Also worth knowing:** there is no font size option. Pango sets the text in 12 pt, so a size of n px is `dpi: 6 * n`. Armenian shaping works. Per image: 6 ms for a line of text as raw pixels, 40 ms if encoded as PNG in between; the final PNG takes 93 ms, or 258 ms with a palette (a quarter of the size).
