import {panelArt} from './Plate.jsx'
import originals from './pavilion-originals.js'
export const wardrobe=id=>'/assets/pavilion/'+id+'.webp'
export const nightArt=(i,n)=>i===5?wardrobe('wan-'+n):panelArt('night-'+i+'-'+n)
export const prints=i=>[
 ['系带浴袍',wardrobe('robe-'+i)],['肚兜寝衣',wardrobe('silk-'+i)],
 ...(originals[i]||[]),
 ['池边小憩',wardrobe('sit-'+i)],['拭发',wardrobe('dry-'+i)],['梳妆',wardrobe('comb-'+i)],['花瓣香汤',wardrobe('soak-'+i)],
 ['春衣合卷',wardrobe('look')]
]
