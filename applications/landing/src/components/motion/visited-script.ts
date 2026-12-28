export const VISITED_KEY = "etch-visited";

export const VISITED_SCRIPT = `try{if(sessionStorage.getItem("${VISITED_KEY}"))document.documentElement.dataset.seen=""}catch(e){}`;
