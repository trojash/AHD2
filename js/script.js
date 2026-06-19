const searchInput = document.getElementById("search1");
const resultsDiv = document.getElementById("blogsResultado");

searchInput.addEventListener("input", async () => {
  const query = searchInput.value.trim();

  if (!query) {
    resultsDiv.innerHTML = "";
    return;
  }

  try {
  
    const searchURL = `https://es.wikipedia.org/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(
      query
    )}&format=json&origin=*`;

    const searchRes = await fetch(searchURL);
    const searchData = await searchRes.json();

    const results = searchData?.query?.search || [];

  
    const fullResults = await Promise.all(
      results.map(async (item) => {
        const pageURL = `https://es.wikipedia.org/w/api.php?action=query&titles=${encodeURIComponent(
          item.title
        )}&prop=pageimages&piprop=thumbnail&pithumbsize=300&format=json&origin=*`;

        const pageRes = await fetch(pageURL);
        const pageData = await pageRes.json();

        const page = Object.values(pageData.query.pages)[0];

        return {
          title: item.title,
          snippet: item.snippet,
          pageid: page.pageid,
          image: page.thumbnail?.source
        };
      })
    );

    render(fullResults);

  } catch (error) {
    console.error(error);
    resultsDiv.innerHTML = "<p>Error al buscar datos</p>";
  }
});

function render(results) {
  resultsDiv.innerHTML = "";

  if (!results.length) {
    resultsDiv.innerHTML = "<p>No se encontraron resultados</p>";
    return;
  }

  results.forEach(r => {
    const card = document.createElement("div");
    card.classList.add("card");

    card.innerHTML = `
      <img src="${r.image || "https://via.placeholder.com/300x160"}" alt="${r.title}">
      <h3>${r.title}</h3>
      <p>${cleanText(r.snippet || "Sin descripción")}</p>
      <a href="https://es.wikipedia.org/?curid=${r.pageid}" target="_blank">
        Leer más
      </a>
    `;

    resultsDiv.appendChild(card);
  });
}


function cleanText(html) {
  const temp = document.createElement("div");
  temp.innerHTML = html;
  return temp.textContent;
}