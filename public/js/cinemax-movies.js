(function () {
    const storageKey = "cinemaxMovies";

    const defaultMovies = [
        {
            name: "Avengers",
            type: "International",
            poster: "/images/movie-avengers.webp"
        },
        {
            name: "Inside Out",
            type: "International",
            poster: "/images/movie-insideout.webp"
        },
        {
            name: "Spider-Man",
            type: "International",
            poster: "/images/movie-spiderman.webp"
        },
        {
            name: "Balota",
            type: "Local",
            poster: "/images/movie-balota.webp"
        }
    ];

    const movieSelect = document.getElementById("movie");
    const movieGrid = document.getElementById("movieGrid");
    const movieNote = document.getElementById("moviePicked");
    const continueButton = document.getElementById("movieContinue");
    const adminPanel = document.getElementById("movieAdmin");
    const roleBadge = document.getElementById("roleBadge");

    let movies = loadMovies();
    let isAdmin = false;

    window.movieSelection = {
        confirmed: false,
        pickedName: null
    };

    function loadMovies() {
        try {
            const savedMovies = JSON.parse(
                localStorage.getItem(storageKey)
            );

            if (Array.isArray(savedMovies) && savedMovies.length) {
                return savedMovies;
            }
        } catch (error) {
            console.error("Unable to load movies:", error);
        }

        return defaultMovies;
    }

    function saveMovies() {
        try {
            localStorage.setItem(
                storageKey,
                JSON.stringify(movies)
            );
            return true;
        } catch (error) {
            alert(
                "Browser storage is full. Use a smaller poster or delete a movie."
            );
            return false;
        }
    }

    function createElement(tagName, text, className) {
        const element = document.createElement(tagName);

        if (text) {
            element.textContent = text;
        }

        if (className) {
            element.className = className;
        }

        return element;
    }

    function renderMovies() {
        const selection = window.movieSelection;

        movieSelect.replaceChildren(
            ...movies.map(movie => {
                const option = new Option(
                    `${movie.name} (${movie.type})`,
                    movie.name
                );
                option.dataset.type = movie.type;
                return option;
            })
        );

        if (selection.confirmed && selection.pickedName) {
            movieSelect.value = selection.pickedName;
        }

        movieGrid.replaceChildren(
            ...movies.map(movie => {
                const item = createElement(
                    "div",
                    "",
                    "movie-item"
                );
                const card = createElement(
                    "button",
                    "",
                    "movie-card"
                );

                card.type = "button";
                card.dataset.movie = movie.name;
                card.setAttribute(
                    "aria-pressed",
                    String(movie.name === selection.pickedName)
                );

                const poster = createElement("img");
                poster.src = movie.poster;
                poster.alt = movie.name;

                const title = createElement("span", movie.name);
                title.append(createElement("small", movie.type));
                card.append(poster, title);

                card.addEventListener("click", () => {
                    selection.pickedName = movie.name;
                    selection.confirmed = false;
                    renderMovies();
                });

                item.append(card);

                if (isAdmin) {
                    const deleteButton = createElement(
                        "button",
                        "DELETE",
                        "movie-delete"
                    );
                    deleteButton.type = "button";
                    deleteButton.addEventListener("click", () => {
                        deleteMovie(movie.name);
                    });
                    item.append(deleteButton);
                }

                item.hidden =
                    selection.confirmed &&
                    movie.name !== selection.pickedName;

                return item;
            })
        );

        continueButton.disabled = !selection.pickedName;
        continueButton.textContent =
            selection.confirmed ? "CHANGE MOVIE" : "CONTINUE";

        if (!selection.pickedName) {
            movieNote.textContent =
                "Click a poster, then press Continue.";
        } else if (selection.confirmed) {
            movieNote.textContent =
                "Selected movie: " + selection.pickedName;
        } else {
            movieNote.textContent =
                "You clicked: " + selection.pickedName;
        }
    }

    function deleteMovie(movieName) {
        if (movies.length === 1) {
            alert("Keep at least one movie.");
            return;
        }

        if (!confirm("Delete " + movieName + "?")) {
            return;
        }

        movies = movies.filter(movie => movie.name !== movieName);

        if (!saveMovies()) {
            return;
        }

        if (window.movieSelection.pickedName === movieName) {
            window.movieSelection.pickedName = null;
            window.movieSelection.confirmed = false;
        }

        renderMovies();
    }

    async function shrinkPoster(file) {
        const bitmap = await createImageBitmap(file);
        const canvas = createElement("canvas");

        canvas.width = Math.min(400, bitmap.width);
        canvas.height = Math.round(
            bitmap.height * canvas.width / bitmap.width
        );

        const context = canvas.getContext("2d");
        context.drawImage(
            bitmap,
            0,
            0,
            canvas.width,
            canvas.height
        );

        return canvas.toDataURL("image/jpeg", 0.8);
    }

    document
        .getElementById("addMovie")
        .addEventListener("click", async () => {
            const nameInput =
                document.getElementById("newName");
            const posterInput =
                document.getElementById("newPoster");
            const typeSelect =
                document.getElementById("newType");
            const name = nameInput.value.trim();
            const file = posterInput.files[0];

            if (!name || !file) {
                alert("Enter a name and choose a poster.");
                return;
            }

            const nameAlreadyExists = movies.some(movie =>
                movie.name.toLowerCase() === name.toLowerCase()
            );

            if (nameAlreadyExists) {
                alert("That movie already exists.");
                return;
            }

            let poster;

            try {
                poster = await shrinkPoster(file);
            } catch (error) {
                alert("That file is not a readable image.");
                return;
            }

            movies.push({
                name,
                type: typeSelect.value,
                poster
            });

            if (!saveMovies()) {
                return;
            }

            nameInput.value = "";
            posterInput.value = "";
            renderMovies();
        });

    continueButton.addEventListener("click", () => {
        const selection = window.movieSelection;

        if (!selection.pickedName) {
            return;
        }

        selection.confirmed = !selection.confirmed;
        renderMovies();

        if (selection.confirmed) {
            movieSelect.dispatchEvent(
                new Event("change", { bubbles: true })
            );
        }
    });

    function updateAdminControls() {
        isAdmin =
            roleBadge.textContent.trim().toLowerCase() === "admin";
        adminPanel.hidden = !isAdmin;
        renderMovies();
    }

    new MutationObserver(updateAdminControls).observe(
        roleBadge,
        {
            childList: true,
            characterData: true,
            subtree: true
        }
    );

    window.resetMovieSelection = function () {
        window.movieSelection.confirmed = false;
        window.movieSelection.pickedName = null;
        renderMovies();
    };

    updateAdminControls();
})();
