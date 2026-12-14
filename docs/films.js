const library = document.querySelector(".films");
const modal = document.createElement("dialog");
document.body.append(modal);
modal.onclose = () => modal.replaceChildren();

library.addEventListener("click", event => {
  const link = event.target.closest("a");
  if (!link || link.hostname !== "www.youtube.com" || event.ctrlKey || event.metaKey) return;
  const id = new URL(link.href).searchParams.get("v");
  if (!/^[a-zA-Z0-9_-]{11}$/.test(id)) return;
  event.preventDefault();
  const player = document.createElement("iframe");
  player.title = link.closest("article").querySelector("h3").textContent;
  player.allow = "autoplay; fullscreen";
  player.src = "https://www.youtube-nocookie.com/embed/" + id + "?autoplay=1";
  const bar = document.createElement("div");
  const direct = document.createElement("a");
  direct.href = link.href;
  direct.textContent = "Open on YouTube ↗";
  const close = document.createElement("button");
  close.textContent = "Close";
  close.onclick = () => modal.close();
  bar.append(direct, close);
  modal.append(bar, player);
  modal.showModal();
});

async function loadPublishedFilms() {
  const source = "https://raw.githubusercontent.com/Ammarattia94/toonammar/main/";
  const response = await fetch(source + "state/posted.json");
  if (!response.ok) return;
  const { posts } = await response.json();
  for (const film of posts) {
    if (!/^[a-z0-9-]+$/.test(film.id) || !/^[a-zA-Z0-9_-]{11}$/.test(film.youtube || "")) continue;
    const url = "https://www.youtube.com/watch?v=" + film.youtube;
    if (library.querySelector('a[href="' + url + '"]')) continue;
    const card = library.lastElementChild.cloneNode(true);
    card.querySelector("h3").textContent = film.title;
    card.querySelector("p").textContent = new Date(film.at).toLocaleDateString("en-GB", {dateStyle:"long"});
    const image = card.querySelector("img");
    image.src = source + "covers/" + film.id + ".jpg";
    image.alt = film.title;
    card.querySelectorAll("a[href*='youtube.com']").forEach(link => link.href = url);
    const ig = card.querySelector("a[href*='instagram.com']");
    if (film.permalink?.startsWith("https://www.instagram.com/")) ig.href = film.permalink;
    else ig.remove();
    library.prepend(card);
  }
}
loadPublishedFilms().catch(() => console.info("Showing the built-in films."));
