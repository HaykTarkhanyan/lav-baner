# A font can draw one letter as two: «ու» came out as «ՈՈւ»

**Symptom:** in the font Dzeragir every «ու» in a heading had one «Ո» too many («ՀԱՎԱՔԱԾՈՈւՆԵՐ»).

**Cause:** the font has no plain «ւ»; under that letter it keeps a finished «Ու» sign. In today's spelling «ւ» only follows «ո», so whoever types "ու" gets three signs.

**Fix:** a substitution rule added to the font with fontTools: ո + ւ becomes the sign alone. It has to sit in the feature `ccmp`; `liga` is switched off by browsers as soon as text has letter-spacing.

**Check for every new Armenian font:** look at «ու», «և» and «ՈՒ» before using it. The preview pictures on fonter.am show single letters only.
