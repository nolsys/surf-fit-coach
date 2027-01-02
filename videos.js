// The best YouTube video for each exercise: exercise id -> YouTube video id (the 11 characters after v=).
// An exercise with no video here gets a YouTube search for its name instead.
export const VIDEOS = {
};
export const videoUrl = (id, name) => /^[\w-]{11}$/.test(VIDEOS[id] || "") ? "https://www.youtube.com/watch?v=" + VIDEOS[id] : "https://www.youtube.com/results?search_query=" + encodeURIComponent(name + " exercise form");
