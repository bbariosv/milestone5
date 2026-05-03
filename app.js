$(document).ready(function() {

    let currentPage = 1;
    let currentQuery = "Star Wars";
    let currentTarget = "#search-results";

    const API_KEY = "f691baf95d6e481fe0f098e670e9a1fb";
    const BASE_URL = "https://api.themoviedb.org/3";
    const IMG_URL = "https://image.tmdb.org/t/p/w500";

    // Load default search on page load
    fetchMovies(`${BASE_URL}/search/movie?api_key=${API_KEY}&query=${currentQuery}&page=${currentPage}`, currentTarget);

    // ─── FETCH MOVIES ───────────────────────────────────────────────────────────
    function fetchMovies(url, target) {
        $(target).html("<div class='col-12 text-center py-5'><div class='spinner-border text-primary' role='status'><span class='visually-hidden'>Loading...</span></div><p class='mt-2 text-muted'>Loading movies...</p></div>");

        $.ajax({
            url: url,
            method: 'GET',
            success: function(data) {
                if (data.results.length === 0) {
                    $(target).html("<div class='col-12 text-center py-5'><p class='text-muted fs-5'>No results found.</p></div>");
                    return;
                }

                const formatted = data.results.map(item => ({
                    id: item.id,
                    title: item.title || item.name,
                    year: (item.release_date || "N/A").substring(0, 4),
                    poster: item.poster_path ? IMG_URL + item.poster_path : 'https://via.placeholder.com/300x450?text=No+Poster',
                    rating: item.vote_average ? item.vote_average.toFixed(1) : "N/A"
                }));

                const template = $('#movie-card-template').html();
                const rendered = Mustache.render(template, { items: formatted });

                $(target).html(rendered);
                $('#page-info').text(`Page ${data.page}`);
            },
            error: function() {
                $(target).html("<div class='col-12 text-center py-5'><p class='text-danger'>Error loading data. Please try again.</p></div>");
            }
        });
    }

    // ─── NAVIGATION BUTTONS ─────────────────────────────────────────────────────
    $('#btn-search-view').click(function() {
        $('#search-section').show();
        $('#collection-section').hide();
        currentTarget = "#search-results";
    });

    $('#btn-popular').click(function() {
        showCollection(`${BASE_URL}/movie/top_rated?api_key=${API_KEY}&page=1`, "⭐ Top-Rated Items");
    });

    $('#btn-bookshelf').click(function() {
        showCollection(`${BASE_URL}/trending/movie/week?api_key=${API_KEY}`, "🔥 Weekly Trending");
    });

    function showCollection(url, title) {
        $('#search-section').hide();
        $('#collection-section').show();
        $('#collection-title').text(title);
        currentTarget = "#collection-results";
        fetchMovies(url, currentTarget);
    }

    // ─── SEARCH BUTTON ──────────────────────────────────────────────────────────
    $('#btn-do-search').click(function() {
        const q = $('#query').val().trim();
        if (q) {
            currentQuery = q;
            currentPage = 1;
            currentTarget = "#search-results";
            $('#search-section').show();
            $('#collection-section').hide();
            const searchUrl = `${BASE_URL}/search/movie?api_key=${API_KEY}&query=${encodeURIComponent(q)}&page=${currentPage}`;
            fetchMovies(searchUrl, currentTarget);
        }
    });

    // Allow pressing Enter to search
    $('#query').keypress(function(e) {
        if (e.which === 13) {
            $('#btn-do-search').click();
        }
    });

    // ─── MOVIE CARD CLICK → DETAILS MODAL ───────────────────────────────────────
    $(document).on('click', '.movie-card', function() {
        const id = $(this).data('id');

        // Show loading state inside modal
        $('#details-content').html("<div class='text-center py-5'><div class='spinner-border text-primary' role='status'></div><p class='mt-2'>Loading details...</p></div>");
        const detailsModal = new bootstrap.Modal(document.getElementById('details-panel'));
        detailsModal.show();

        $.ajax({
            url: `${BASE_URL}/movie/${id}?api_key=${API_KEY}`,
            method: 'GET',
            success: function(movie) {
                const template = $('#detail-template').html();
                const detailData = {
                    title: movie.title,
                    year: movie.release_date || "N/A",
                    poster: movie.poster_path ? IMG_URL + movie.poster_path : 'https://via.placeholder.com/300x450',
                    description: movie.overview || "No description available.",
                    rating: movie.vote_average ? movie.vote_average.toFixed(1) : "N/A",
                    language: movie.original_language ? movie.original_language.toUpperCase() : "N/A",
                    budget: movie.budget ? movie.budget.toLocaleString() : "N/A"
                };

                const rendered = Mustache.render(template, detailData);
                $('#details-content').html(rendered);

                // Update modal title with movie name
                $('#detailsModalLabel').text('🎬 ' + movie.title);
            },
            error: function() {
                $('#details-content').html("<p class='text-danger text-center py-4'>Could not load movie details.</p>");
            }
        });
    });

    // ─── CLOSE DETAILS ──────────────────────────────────────────────────────────
    $('#close-details').click(function() {
        const modalEl = document.getElementById('details-panel');
        const modalInstance = bootstrap.Modal.getInstance(modalEl);
        if (modalInstance) modalInstance.hide();
    });

    // ─── PAGINATION ─────────────────────────────────────────────────────────────
    $('#next-page').click(function() {
        currentPage++;
        const url = `${BASE_URL}/search/movie?api_key=${API_KEY}&query=${currentQuery}&page=${currentPage}`;
        fetchMovies(url, currentTarget);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    });

    $('#prev-page').click(function() {
        if (currentPage > 1) {
            currentPage--;
            const url = `${BASE_URL}/search/movie?api_key=${API_KEY}&query=${currentQuery}&page=${currentPage}`;
            fetchMovies(url, currentTarget);
            window.scrollTo({ top: 0, behavior: 'smooth' });
        }
    });

    // ─── GRID / LIST VIEW TOGGLE ────────────────────────────────────────────────
    $('#grid-mode').click(function() {
        $(currentTarget).removeClass('list-view').addClass('grid-view');
        $('#grid-mode').addClass('active');
        $('#list-mode').removeClass('active');
    });

    $('#list-mode').click(function() {
        $(currentTarget).removeClass('grid-view').addClass('list-view');
        $('#list-mode').addClass('active');
        $('#grid-mode').removeClass('active');
    });

});
