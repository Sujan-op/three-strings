import path from 'path';
// '@story' = src/story (the engine's light table imports '@story/look')
export const override = (c) => ({...c, resolve: {...c.resolve, alias: {...(c.resolve?.alias ?? {}), '@story': path.resolve(process.cwd(), 'src/story')}}});
