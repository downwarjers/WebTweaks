export const GQL = {
  MEDIA_FIELDS: `id idMal title { romaji native } status coverImage { medium } format episodes seasonYear startDate { year month day }`,
  SEARCH: `query($s:String){Page(page:1,perPage:10){media(search:$s,type:ANIME,sort:SEARCH_MATCH){id idMal title{romaji english native} status coverImage{medium} episodes seasonYear startDate{year month day} format externalLinks{url site}}}}`,
  SEARCH_RANGE: `query ($start:FuzzyDateInt,$end:FuzzyDateInt){Page(page:1,perPage:100){media(startDate_greater:$start,startDate_lesser:$end,type:ANIME,format_in:[MOVIE]){id idMal title{romaji native} status startDate{year month day}externalLinks{url site}}}}`,
  GET_MEDIA: `query ($id:Int){Media(id:$id){id idMal title{romaji native} status coverImage{medium}seasonYear episodes startDate{year month day} format }}`,
  GET_USER_STATUS: `query ($id:Int){Media(id:$id){mediaListEntry{status progress}}}`,
  UPDATE_PROGRESS: `mutation ($id:Int,$p:Int){SaveMediaListEntry(mediaId:$id,progress:$p){id progress status}}`,
  UPDATE_STATUS: `mutation ($id:Int,$status:MediaListStatus){SaveMediaListEntry(mediaId:$id,status:$status){id progress status}}`,
  GET_VIEWER: `query { Viewer { id name } }`,
  SEQUEL_CHAIN: (fields: string): string => `
    query ($id: Int) {
      Media(id: $id) { ${fields} relations { edges { relationType(version: 2) node { ${fields} relations { edges { relationType(version: 2) node { ${fields} relations { edges { relationType(version: 2) node { ${fields} } } } } } } } } } }
    }`,
  GET_MEDIA_AND_STATUS: `query ($id: Int) {
    Media(id: $id) {
      id idMal title { romaji native } status coverImage { medium } episodes seasonYear startDate { year month day } format
      mediaListEntry { status progress id }
      characters(sort: [ROLE, RELEVANCE], perPage: 25) {
        edges {
          role
          node {
            name { native full }
          }
          voiceActors(language: JAPANESE) {
            id
            name { native full }
          }
        }
      }
    }
  }`,
};
