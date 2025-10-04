import './style.css';

const ACCESS_KEY = import.meta.env.VITE_ACCESS_KEY;

const searchPhoto = document.querySelector("#search-photo");
const searchBtn = document.querySelector("#search-btn");
const colorInput = document.querySelector('#color-select');
const prevBtn = document.querySelector("#btn-prev");
const nextBtn = document.querySelector("#btn-next");
const orientation = document.querySelector("#orientation");
const perPage = document.querySelector('#perPage');
const footer = document.querySelector("footer");
const pageNumber = document.createElement("p");

let currentPage = 1;
let currentKeyword = "";

pageNumber.textContent = currentPage;
footer.insertBefore(pageNumber, prevBtn.nextSibling);

const getPhotos = async (keyword, page = 1) => {
  currentPage = page;
  currentKeyword = keyword;
  const resultsPerPage = perPage.value;

  const container = document.querySelector("#photo-container");
  container.innerHTML = "";
  for (let i = 0; i < 10; i++) {
  const li = document.createElement("li");
  li.classList.add("skeleton");
  container.appendChild(li);
}


  let url = `https://api.unsplash.com/search/photos?page=${page}&query=${keyword}&per_page=${resultsPerPage}&client_id=${ACCESS_KEY}`;

  if (colorInput.value !== "") url += `&color=${colorInput.value}`;
  if (orientation.value !== "") url += `&orientation=${orientation.value}`;


  try {
    const res = await fetch(url);
    if (!res.ok) throw new Error("Error de red");
    const data = await res.json();
    mapPhotos(data.results);
  } catch (error) {
    container.innerHTML = "<h2>No se pudieron cargar las imágenes</h2>";
    console.error(error);
  }

 
  pageNumber.textContent = currentPage;
  prevBtn.disabled = currentPage === 1;
};

const mapPhotos = (photos) => {
  const mappedPhotos = photos.map(photo => ({
    alt: photo.alt_description || "Imagen sin descripción",
    photo: photo.urls.regular,
    original_photo: photo.urls.raw,
    color: photo.color,
  }));

  printPhotos(mappedPhotos);
};

const printPhotos = (photos) => {
  const container = document.querySelector('#photo-container');
  container.innerHTML = "";

  if (photos.length) {
    photos.forEach(photo => {
      const li = document.createElement('li');
      li.innerHTML = `
        <a href="${photo.original_photo}" target="_blank">
          <img src="${photo.photo}" alt="${photo.alt}" loading="lazy" />
        </a>
      `;
      container.appendChild(li);
    });
  } else {
    container.innerHTML = "<h2>No hay resultados para tu búsqueda...</h2>";
  }
};


searchBtn.addEventListener("click", () => getPhotos(searchPhoto.value));
searchPhoto.addEventListener("keydown", (event) => {
  if (event.key === 'Enter') getPhotos(searchPhoto.value);
});


prevBtn.addEventListener("click", () => {
  if (currentPage > 1) getPhotos(currentKeyword, currentPage - 1);
});
nextBtn.addEventListener("click", () => getPhotos(currentKeyword, currentPage + 1));


colorInput.addEventListener("change", () => getPhotos(currentKeyword || "Star Wars"));
orientation.addEventListener("change", () => getPhotos(currentKeyword || "Star Wars"));
perPage.addEventListener("change", () => getPhotos(currentKeyword || "Star Wars"));


window.addEventListener("DOMContentLoaded", () => {
  const savedKeyword = localStorage.getItem("lastKeyword") || "Star Wars";
  getPhotos(savedKeyword);

  const toggleFilters = document.querySelector("#toggle-filters");
  const subnavList = document.querySelector("#subnav ul");
  if (toggleFilters && subnavList) {
    toggleFilters.addEventListener("click", () => subnavList.classList.toggle("visible"));
  }
});


window.addEventListener("beforeunload", () => {
  localStorage.setItem("lastKeyword", currentKeyword);
});


