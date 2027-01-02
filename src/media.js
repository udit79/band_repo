export function permalink(value){
 const url=new URL(value)
 const match=url.pathname.match(/^\/(reel|p)\/([a-zA-Z0-9_-]+)\/?$/)
 if(!['https://www.instagram.com','https://instagram.com'].includes(url.origin)||!match)throw Error('Enter an Instagram Reel or post URL.')
 return 'https://www.instagram.com/'+match[1]+'/'+match[2]+'/'
}
