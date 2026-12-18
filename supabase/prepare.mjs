import {copyFileSync} from 'node:fs'
for(const name of ['game.js','companions.js','lore.js','scribe.js'])copyFileSync('src/'+name,'supabase/functions/manmen/'+name)

