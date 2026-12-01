// Coat and eye colours follow the five reference portraits.
export const catBreeds = [
 {id:'gray',name:'민쵸',pattern:'tabby',fur:'#a4a19a',point:'#63645f',chest:'#f1ede2',muzzle:'#f0ebe0',paws:'#e6e3da',eyes:'#a8b988',nose:'#b0897c',ear:1.04,slender:1.04,ruff:1.08},
 {id:'siamese',name:'플라',pattern:'point',fur:'#cdb99a',point:'#30231f',chest:'#e9d8b7',muzzle:'#42342b',paws:'#342822',eyes:'#88b7d5',nose:'#282423',ear:1,slender:1,ruff:1.08},
 {id:'brown',name:'프링',pattern:'tabby',fur:'#b28a55',point:'#493727',chest:'#d4b98c',muzzle:'#e9d9b7',paws:'#b99463',eyes:'#9fb57c',nose:'#a16e59',ear:1.04,slender:.98,ruff:1.02},
 {id:'tabby',name:'페퍼',pattern:'tabby',fur:'#9c805a',point:'#3e3226',chest:'#cbb797',muzzle:'#e8dcc1',paws:'#b99e77',eyes:'#a5b779',nose:'#ac7966',ear:1.08,slender:.96,ruff:1},
 {id:'tuxedo',name:'던이',pattern:'tuxedo',fur:'#252728',point:'#171c1d',chest:'#f2eee3',muzzle:'#f2eee3',paws:'#ece7db',eyes:'#c5bc84',nose:'#343536',ear:1,slender:1.02,ruff:1.08},
] as const;
export type CatId = typeof catBreeds[number]['id'];
export type CatBreed = typeof catBreeds[number];
export const defaultCat:CatId='gray';
export function isCatId(value:unknown):value is CatId{return catBreeds.some(cat=>cat.id===value);}
export function resolveCatId(value:unknown):CatId{
 if(isCatId(value))return value;
 if(value==='russian-blue')return 'gray';
 if(value==='abyssinian')return 'tabby';
 if(value==='aby-siamese')return 'brown';
 return defaultCat;
}
