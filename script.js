document.addEventListener('DOMContentLoaded', () => {
    // --- DATA & STATE ---
    let allPosts = [];
    let authors = [];
    let userInteractions = {};
    let filteredPosts = [];
    let currentPage = 1;
    const postsPerPage = 6;
    let activeAuthorFilter = 'all';
    let activeTagFilter = 'all';
    let activeCategoryFilter = 'all';
    let quill;
    const availableReactions = [...new Set(['👍', '❤️', '😂', '😮', '😢', '🥰', '🥹', '😆', '🤣', '😍', '😘', '😵‍💫', '🫢', '🤗', '🫡', '☠️', '🫶', '👏', '👌', '👀', '💯'])];
    let imageBase64 = '';
    let audioBase64 = '';
    let videoBase64 = '';
    let recognition;
    let isListening = false;
    let speechTargetElement = null;
    
    // --- STORAGE KEYS ---
    const postsKey = 'Blogging: Bigger & Better_posts';
    const authorsKey = 'Blogging: Bigger & Better_authors';
    const interactionsKey = 'Blogging: Bigger & Better_interactions';
    const viewsKey = 'Blogging: Bigger & Better_views';
    const draftKey = 'Blogging: Bigger & Better_draft';
    const recentKey = 'Blogging: Bigger & Better_recent';

    // --- INITIAL DATA ---
    const categories = [ "Personal Blogs", "Travel Blogs", "Food Blogs", "Fashion Blogs", "Technology Blogs", "Educational Blogs", "Business Blogs", "Health & Fitness Blogs", "Finance Blogs", "Entertainment Blogs", "Gaming Blogs", "Parenting Blogs", "Photography Blogs", "Art & Design Blogs", "DIY & Craft Blogs", "Pet Blogs", "Book Blogs", "Science Blogs", "Politics Blogs", "Spirituality & Religion Blogs" ];
    const initialPostsData = [
      { "id": 1, "type": "standard", "authorId": 1, "featured": true, "title": "The Future of Artificial Intelligence", "content": "<h2>Exploring the AI Horizon</h2><p>AI is rapidly evolving...</p>", "imageUrl": "https://placehold.co/800x400/7c3aed/ffffff?text=AI+Future", "date": "2025-08-01T10:00:00Z", "tags": ["AI", "Technology"], "category": "Technology Blogs", "likes": 302, "dislikes": 10, "reactions": {"❤️": 85, "😮": 15}, "comments": [], "views": 1200 },
      { "id": 2, "type": "video", "authorId": 2, "featured": true, "title": "A Deep Dive into Modern JavaScript", "content": "<p>ES2025 has powerful features...</p>", "imageUrl": "https://placehold.co/800x400/f59e0b/ffffff?text=Video+Poster", "videoUrl": "http://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4", "date": "2025-07-28T11:30:00Z", "tags": ["JavaScript", "Web Dev"], "category": "Technology Blogs", "likes": 512, "dislikes": 5, "reactions": {"👍": 250}, "comments": [], "views": 2500 },
      { "id": 3, "type": "audio", "authorId": 1, "featured": false, "title": "Podcast: The Art of Design", "content": "<p>In this episode, we discuss the principles of good design...</p>", "imageUrl": "https://placehold.co/600x400/10b981/ffffff?text=Audio+Cover", "audioUrl": "https://audio.jukehost.co.uk/Ta4QWfpMKaJAAVeLUzNX1z75V4lNzSNH", "date": "2025-07-25T14:00:00Z", "tags": ["Design", "Podcast"], "category": "Art & Design Blogs", "likes": 180, "dislikes": 2, "reactions": {"❤️": 90}, "comments": [], "views": 850 },
      { "id": 4, "type": "standard", "authorId": 1, "featured": true, "title": "A Rainy Morning in Hyderabad", "content": "<h2>The smell of fresh rain</h2><p> A cup of chai in hand,the aromatic fregrance of hot Samosa and the sound of auto-rickshaws in the distance - monsoons in Hyderabad feel like pure magic...</p>", "imageUrl": "https://placehold.co/800x400/7c3aed/ffffff?text=Hyderabad+Diaries", "date": "2025-08-01T10:00:00Z", "tags": ["HyderabadDiaries", "MonsoonVibes"], "category": "Personal Blogs", "likes": 302, "dislikes": 10, "reactions": {"❤️": 85, "😮": 15}, "comments": [], "views": 980  },
      { "id": 5, "type": "video", "authorId": 2, "featured": true, "title": "A Deep Dive into Modern JavaScript", "content": "<p>ES2025 has powerful features...</p>", "imageUrl": "https://placehold.co/800x400/f59e0b/ffffff?text=Video+Poster", "videoUrl": "https://www.youtube.com/watch?v=FbXOsVByKmk", "date": "2025-07-28T11:30:00Z", "tags": ["JavaScript", "Web Dev"], "category": "Technology Blogs", "likes": 512, "dislikes": 5, "reactions": {"👍": 250}, "comments": [], "views": 3200 },
      { "id": 6, "type": "audio", "authorId": 1, "featured": false, "title": "Podcast: The Art of Design", "content": "<p>In this episode, we discuss the principles of good design...</p>", "imageUrl": "https://placehold.co/600x400/10b981/ffffff?text=Audio+Cover", "audioUrl": "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3", "date": "2025-07-25T14:00:00Z", "tags": ["Design", "Podcast"], "category": "Art & Design Blogs", "likes": 180, "dislikes": 2, "reactions": {"❤️": 90}, "comments": [], "views": 720  }
    ];
    const initialAuthorsData = [
      { "id": 1, "name": "Jane Doe", "avatar": "https://placehold.co/100x100/eab308/ffffff?text=JD" },
      { "id": 2, "name": "John Smith", "avatar": "https://placehold.co/100x100/22c55e/ffffff?text=JS" },
    ];

    // --- DOM ELEMENTS ---
    const postsGrid = document.getElementById('posts-grid');
    const loader = document.getElementById('infinite-scroll-loader');
    const searchInput = document.getElementById('search-input');
    const sortSelect = document.getElementById('sort-select');
    const categorySelect = document.getElementById('category-select');
    const authorFilterContainer = document.getElementById('author-filter-container');
    const tagsContainer = document.getElementById('tags-container');
    const singlePostModal = document.getElementById('single-post-modal');
    const singlePostPanel = document.getElementById('single-post-panel');
    const postModal = document.getElementById('post-modal');
    const themeToggleBtn = document.getElementById('theme-toggle-btn');
    const progressBar = document.getElementById('progress-bar');
    const carouselContainer = document.getElementById('featured-carousel');
    const imageUploadInput = document.getElementById('post-image-upload');
    const audioUploadInput = document.getElementById('post-audio-upload');
    const videoUploadInput = document.getElementById('post-video-upload');
    const livePreviewContainer = document.getElementById('live-preview-container');
    const showBookmarksBtn = document.getElementById('show-bookmarks-btn');
    const mainTitle = document.getElementById('main-title');
    const postTypeSelect = document.getElementById('post-type');
    const postCategorySelect = document.getElementById('post-category');
    const audioUploadContainer = document.getElementById('audio-upload-container');
    const videoUploadContainer = document.getElementById('video-upload-container');
    const speechTitleBtn = document.getElementById('speech-title-btn');
    const speechTagsBtn = document.getElementById('speech-tags-btn');
    const removeImageBtn = document.getElementById('remove-image-btn');
    const removeAudioBtn = document.getElementById('remove-audio-btn');
    const removeVideoBtn = document.getElementById('remove-video-btn');
    const closePostModalBtn = document.getElementById('close-post-modal-btn');
    const trendingPostsWidget = document.getElementById('trending-posts-widget');
    const recentPostsWidget = document.getElementById('recent-posts-widget');
    
    // --- DATA MANAGEMENT ---
    function loadData() {
        const storedPosts = JSON.parse(localStorage.getItem(postsKey));
        allPosts = (storedPosts && storedPosts.length > 0) ? storedPosts : initialPostsData;
        authors = JSON.parse(localStorage.getItem(authorsKey)) || initialAuthorsData;
        userInteractions = JSON.parse(localStorage.getItem(interactionsKey)) || {};
        const views = JSON.parse(localStorage.getItem(viewsKey)) || {};
        allPosts.forEach(p => p.views = views[p.id] || p.views || 0);

        saveData(postsKey, allPosts);
        saveData(authorsKey, authors);
        saveData(interactionsKey, userInteractions);
    }
    function saveData(key, data) {
        try {
            localStorage.setItem(key, JSON.stringify(data));
        } catch (e) {
            console.error("Error saving data to localStorage. Data might be too large.", e);
        }
    }
    const saveDraft = (draft) => localStorage.setItem(draftKey, JSON.stringify(draft));
    const loadDraft = () => JSON.parse(localStorage.getItem(draftKey));
    const clearDraft = () => localStorage.removeItem(draftKey);

    // --- RENDER FUNCTIONS ---
    function renderPosts(postsToAppend) {
        postsToAppend.forEach(post => {
            const author = authors.find(a => a.id === post.authorId);
            const interaction = userInteractions[post.id] || {};
            const postElement = document.createElement('div');
            postElement.className = 'card-bg bg-white rounded-lg shadow-lg overflow-hidden post-card flex flex-col';
            postElement.setAttribute('data-id', post.id);

            let typeIcon = '';
            if (post.type === 'audio') typeIcon = `<div class="post-type-icon"><i data-feather="headphones" class="w-4 h-4"></i></div>`;
            if (post.type === 'video') typeIcon = `<div class="post-type-icon"><i data-feather="video" class="w-4 h-4"></i></div>`;

            const topReactions = Object.entries(post.reactions || {})
                .sort(([, a], [, b]) => b - a)
                .slice(0, 2);
            
            const reactionsHTML = topReactions.map(([emoji, count]) => `
                <div class="reaction-display-item flex items-center text-xs font-medium bg-gray-100 dark:bg-gray-700 rounded-full px-2 py-1 border-2 border-transparent ${interaction.reacted === emoji ? 'reacted' : ''}">
                    <span>${emoji}</span>
                </div>
            `).join('');
            postElement.innerHTML = `
                    <div class="relative">
                        <img src="${post.imageUrl}" alt="${post.title}" class="w-full h-48 object-cover cursor-pointer post-title-link" loading="lazy">
                        ${typeIcon}
                    </div>
                    <div class="p-6 flex flex-col flex-grow">
                        <h3 class="text-xl font-bold mb-2 text-main cursor-pointer post-title-link">${post.title}</h3>
                        <div class="flex items-center text-sm text-secondary mb-4">
                            ${author ? `<img src="${author.avatar}" alt="${author.name}" class="w-6 h-6 rounded-full mr-2"><span>${author.name}</span>` : ''}
                        </div>
                        <div class="mt-auto pt-4 flex flex-wrap items-center justify-between gap-y-2">
                            <div class="flex items-center gap-2 relative">
                                <button class="action-btn like-btn flex items-center space-x-1 hover:text-green-500 ${interaction.liked ? 'active text-green-500' : 'text-secondary'}"><i data-feather="thumbs-up" class="w-5 h-5"></i><span>${post.likes}</span></button>
                                <button class="action-btn dislike-btn flex items-center space-x-1 hover:text-red-500 ${interaction.disliked ? 'active text-red-500' : 'text-secondary'}"><i data-feather="thumbs-down" class="w-5 h-5"></i><span>${post.dislikes}</span></button>
                                <div class="w-px h-5 bg-gray-200 dark:bg-gray-600"></div>
                                ${reactionsHTML}
                                <button class="action-btn add-reaction-btn p-1.5 rounded-full bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600">
                                    <i data-feather="smile" class="w-4 h-4 text-secondary"></i>
                                </button>
                            </div>
                            <div class="flex items-center space-x-2">
                                <span class="text-xs flex items-center text-secondary"><i data-feather="eye" class="w-4 h-4 mr-1"></i><span class="view-count">${post.views || 0}</span></span>
                                <button class="action-btn bookmark-btn p-1 ${interaction.bookmarked ? 'active text-indigo-500' : 'text-secondary'} hover:text-indigo-500"><i data-feather="bookmark" class="w-4 h-4"></i></button>
                                <button class="action-btn edit-btn p-1 text-secondary hover:text-yellow-500"><i data-feather="edit-2" class="w-4 h-4"></i></button>
                                <button class="action-btn delete-btn p-1 text-secondary hover:text-red-500"><i data-feather="trash-2" class="w-4 h-4"></i></button>
                            </div>
                        </div>
                    </div>`;
            postsGrid.appendChild(postElement);
        });
        feather.replace();
    }

    function renderSinglePost(post) {
        const author = authors.find(a => a.id === post.authorId);
        let mediaHTML = '';
        if (post.type === 'audio' && post.audioUrl) {
            mediaHTML = `<audio controls class="w-full mb-8 rounded-lg" src="${post.audioUrl}"></audio>`;
        }
        if (post.type === 'video' && post.videoUrl) {
            let videoSource = post.videoUrl;
            let videoType = 'video/mp4';

            if (videoSource.startsWith('data:video')) {
                const mimeMatch = videoSource.match(/data:(video\/[^;]+);/);
                if (mimeMatch) videoType = mimeMatch[1];
                mediaHTML = `<video controls poster="${post.imageUrl}" class="w-full rounded-lg mb-8 bg-black"><source src="${videoSource}" type="${videoType}"></video>`;
            } else {
                const youtubeEmbedUrl = getYouTubeEmbedUrl(videoSource);
                if (youtubeEmbedUrl) {
                    mediaHTML = `<iframe class="w-full aspect-video rounded-lg mb-8" src="${youtubeEmbedUrl}" frameborder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>`;
                } else {
                    mediaHTML = `<video controls poster="${post.imageUrl}" class="w-full rounded-lg mb-8 bg-black"><source src="${videoSource}" type="${videoType}"></video>`;
                }
            }
        }

        const encodedTitle = encodeURIComponent(post.title);
        const pageUrl = encodeURIComponent(window.location.href.split('#')[0] + '#post/' + post.id);

        singlePostPanel.innerHTML = `
            <div class="p-8">
                <div class="flex justify-between items-start">
                    <h1 class="text-4xl font-bold text-main mb-4">${post.title}</h1>
                    <button id="close-single-post" class="p-2 -mt-2 -mr-2"><i data-feather="x" class="w-8 h-8 text-secondary"></i></button>
                </div>
                <div class="flex items-center text-secondary mb-6">
                    ${author ? `<img src="${author.avatar}" alt="${author.name}" class="w-10 h-10 rounded-full mr-3"><span>By ${author.name} on ${new Date(post.date).toLocaleDateString()}</span>` : ''}
                </div>
                <div class="flex items-center space-x-4 mb-8 pb-4 border-b border-color">
                    <h4 class="text-lg font-semibold text-main">Share:</h4>
                    <a href="https://wa.me/?text=${encodedTitle}%20${pageUrl}" target="_blank" class="text-secondary hover:text-green-500"><i data-feather="message-circle" class="w-6 h-6"></i></a>
                    <a href="mailto:?subject=${encodedTitle}&body=Check%20out%20this%20article:%20${pageUrl}" class="text-secondary hover:text-blue-500"><i data-feather="mail" class="w-6 h-6"></i></a>
                    <button id="copy-link-btn" class="text-secondary hover:text-indigo-500"><i data-feather="link" class="w-6 h-6"></i></button>
                </div>
                ${mediaHTML}
                <div class="prose dark:prose-invert max-w-none text-secondary leading-relaxed mb-12">${post.content}</div>
                <h3 class="text-2xl font-bold text-main mb-6">Comments</h3>
                <div id="comment-section"></div>
            </div>`;
        renderComments(post.id, post.comments);
        singlePostModal.classList.remove('opacity-0', 'pointer-events-none');
        progressBar.style.display = 'block';
        singlePostModal.scrollTop = 0;
        updateProgressBar();
        feather.replace();
    }

    function renderComments(postId, comments, parentId = null, container = null) {
        const commentContainer = container || document.getElementById('comment-section');
        if (!container) {
            commentContainer.innerHTML = `
                <form class="comment-form mb-8" data-post-id="${postId}" data-parent-id="">
                    <textarea name="comment" class="w-full p-2 border rounded-lg card-bg text-main border-color" rows="3" placeholder="Add a comment..." required></textarea>
                    <button type="submit" class="mt-2 px-4 py-2 bg-indigo-600 text-white rounded-lg">Post Comment</button>
                </form>`;
        }
        comments.filter(c => c.parentId === parentId).forEach(comment => {
            const commentEl = document.createElement('div');
            commentEl.className = 'comment-thread py-4';
            commentEl.dataset.commentId = comment.id;
            commentEl.innerHTML = `
                <div class="comment-body">
                    <div class="comment-thread-line"></div>
                    <div class="flex items-start">
                        <img src="https://placehold.co/40x40/a78bfa/ffffff?text=${comment.author.charAt(0)}" class="w-10 h-10 rounded-full mr-4">
                        <div class="flex-1 ${parentId ? 'reply-connector' : ''}">
                            <p class="font-bold text-main">${comment.author}</p>
                            <div class="comment-text-display">
                                <p class="text-secondary my-2">${comment.text}</p>
                            </div>
                            <div class="comment-edit-form hidden">
                                <textarea class="w-full p-2 border rounded-lg card-bg text-main border-color" rows="2">${comment.text}</textarea>
                                <div class="flex space-x-2 mt-2">
                                    <button class="save-edit-btn text-sm text-indigo-500">Save</button>
                                    <button class="cancel-edit-btn text-sm text-gray-500">Cancel</button>
                                </div>
                            </div>
                            <div class="flex items-center gap-4 mt-2">
                                <button class="reply-btn text-sm text-indigo-500" data-comment-id="${comment.id}">Reply</button>
                                <button class="edit-comment-btn text-sm text-yellow-500">Edit</button>
                                <button class="delete-comment-btn text-sm text-red-500">Delete</button>
                            </div>
                            <div class="reply-form-container hidden mt-4 p-4 rounded-lg bg-gray-100 dark:bg-gray-800 border border-color"></div>
                        </div>
                    </div>
                    <div class="replies-container pl-6"></div>
                </div>
                `;
            commentContainer.appendChild(commentEl);
            const repliesContainer = commentEl.querySelector('.replies-container');
            renderComments(postId, comments, comment.id, repliesContainer);
        });
    }
    
    function renderAuthorFilters() {
        authorFilterContainer.innerHTML = `<button class="filter-btn author-filter-btn filter-btn-active px-4 py-1.5 text-sm font-medium rounded-full" data-author-id="all">All Authors</button>`;
        authors.forEach(author => {
            authorFilterContainer.innerHTML += `<button class="filter-btn author-filter-btn px-4 py-1.5 text-sm font-medium rounded-full" data-author-id="${author.id}">${author.name}</button>`;
        });
    }
    
    function renderTags() {
        const allTags = [...new Set(allPosts.flatMap(p => p.tags))].sort();
        tagsContainer.innerHTML = `<button class="filter-btn tag-filter-btn filter-btn-active px-4 py-1.5 text-sm font-medium rounded-full" data-tag="all">All Tags</button>`;
        allTags.forEach(tag => {
            tagsContainer.innerHTML += `<button class="filter-btn tag-filter-btn px-4 py-1.5 text-sm font-medium rounded-full" data-tag="${tag}">${tag}</button>`;
        });
    }

    function renderCategories() {
        categorySelect.innerHTML = `<option value="all">All Categories</option>`;
        postCategorySelect.innerHTML = '';
        categories.forEach(cat => {
            categorySelect.innerHTML += `<option value="${cat}">${cat}</option>`;
            postCategorySelect.innerHTML += `<option value="${cat}">${cat}</option>`;
        });
    }
    
    function renderPostTypes() {
        const postTypes = ['standard', 'audio', 'video'];
        postTypeSelect.innerHTML = '';
        postTypes.forEach(type => {
            const option = document.createElement('option');
            option.value = type;
            option.textContent = type.charAt(0).toUpperCase() + type.slice(1);
            postTypeSelect.appendChild(option);
        });
    }

    function renderCarousel() {
        const featuredPosts = allPosts.filter(p => p.featured).slice(0, 5);
        if (featuredPosts.length === 0) {
            carouselContainer.style.display = 'none';
            return;
        }
        carouselContainer.innerHTML = `<div class="absolute bottom-0 left-0 right-0 p-4 flex justify-center space-x-3" id="carousel-dots"></div>`;
        const carouselDotsContainer = document.getElementById('carousel-dots');
        
        featuredPosts.forEach((post, index) => {
            const author = authors.find(a => a.id === post.authorId);
            const slide = document.createElement('div');
            slide.className = 'carousel-slide absolute inset-0 w-full h-full opacity-0';
            if (index === 0) slide.classList.remove('opacity-0');
            slide.innerHTML = `
                <img src="${post.imageUrl}" class="w-full h-full object-cover">
                <div class="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent"></div>
                <div class="absolute bottom-0 left-0 p-8 text-white">
                    <h2 class="text-4xl font-bold">${post.title}</h2>
                    <p class="mt-2">by ${author.name}</p>
                </div>`;
            carouselContainer.insertBefore(slide, carouselDotsContainer);

            const dot = document.createElement('button');
            dot.className = 'carousel-dot w-3 h-3 rounded-full bg-white/50 transition';
            if (index === 0) dot.classList.add('bg-white');
            dot.onclick = () => showSlide(index);
            carouselDotsContainer.appendChild(dot);
        });
    }

    function renderPreview() {
        const currentDraft = {
            title: document.getElementById('post-title').value || "Your Title Here",
            authorId: 1, // default author
            content: quill.root.innerHTML,
            imageUrl: imageBase64 || 'https://placehold.co/800x400/cccccc/ffffff?text=Image+Preview',
            audioUrl: audioBase64 || document.getElementById('post-audio-url').value,
            videoUrl: videoBase64 || document.getElementById('post-video-url').value,
            tags: document.getElementById('post-tags-input').value.split(',').map(t => t.trim()).filter(Boolean),
            type: document.getElementById('post-type').value,
            date: new Date().toISOString()
        };
        const author = authors.find(a => a.id === currentDraft.authorId);
        
        let mediaHTML = `<img src="${currentDraft.imageUrl}" alt="Image preview" class="w-full rounded-lg mb-8">`;
        if (currentDraft.type === 'audio' && currentDraft.audioUrl) {
            mediaHTML = `<img src="${currentDraft.imageUrl}" alt="Image preview" class="w-full rounded-lg mb-8"><audio controls class="w-full my-4 rounded-lg" src="${currentDraft.audioUrl}"></audio>`;
        }
        if (currentDraft.type === 'video' && currentDraft.videoUrl) {
            const videoSource = currentDraft.videoUrl.startsWith('data:') ? currentDraft.videoUrl : getYouTubeEmbedUrl(currentDraft.videoUrl) || currentDraft.videoUrl;
            if (videoSource && videoSource.includes('youtube.com/embed')) {
                mediaHTML = `<iframe class="w-full aspect-video rounded-lg mb-8" src="${videoSource}" frameborder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>`;
            } else if (videoSource) {
                mediaHTML = `<video controls poster="${currentDraft.imageUrl}" class="w-full rounded-lg my-4 bg-black"><source src="${videoSource}" type="video/mp4"></video>`;
            }
        }
        
        livePreviewContainer.innerHTML = `
            <div class="p-4">
                <h1 class="text-3xl font-bold text-main mb-4">${currentDraft.title}</h1>
                <div class="flex items-center text-secondary mb-6">
                    ${author ? `<img src="${author.avatar}" alt="${author.name}" class="w-10 h-10 rounded-full mr-3"><span>By ${author.name} on ${new Date(currentDraft.date).toLocaleDateString()}</span>` : ''}
                </div>
                ${mediaHTML}
                <div class="prose dark:prose-invert max-w-none text-secondary leading-relaxed">${currentDraft.content || '<p>Your content will appear here...</p>'}</div>
            </div>`;
        feather.replace();
        saveDraft(currentDraft);
    }

    function renderWidgets() {
        // Trending Posts
        const trendingPosts = [...allPosts].sort((a, b) => (b.views || 0) - (a.views || 0)).slice(0, 5);
        let trendingHTML = `<h3 class="text-xl font-bold text-main mb-4">Trending Posts</h3><div class="space-y-4">`;
        trendingPosts.forEach(post => {
            trendingHTML += `<a href="#post/${post.id}" class="block hover:bg-gray-100 dark:hover:bg-gray-700 p-2 rounded-lg"><p class="font-semibold text-main">${post.title}</p><p class="text-sm text-secondary">${post.views || 0} views</p></a>`;
        });
        trendingPostsWidget.innerHTML = trendingHTML + `</div>`;

        // Recently Viewed
        const recentIds = JSON.parse(localStorage.getItem(recentKey)) || [];
        const recentPosts = recentIds.map(id => allPosts.find(p => p.id === id)).filter(Boolean);
        let recentHTML = `<h3 class="text-xl font-bold text-main mb-4">Recently Viewed</h3><div class="space-y-4">`;
        if (recentPosts.length > 0) {
            recentPosts.forEach(post => {
                recentHTML += `<a href="#post/${post.id}" class="block hover:bg-gray-100 dark:hover:bg-gray-700 p-2 rounded-lg"><p class="font-semibold text-main">${post.title}</p></a>`;
            });
        } else {
            recentHTML += `<p class="text-secondary">No recently viewed posts.</p>`;
        }
        recentPostsWidget.innerHTML = recentHTML + `</div>`;
    }

    // --- LOGIC & HANDLERS ---
    function applyFiltersAndSort() {
        const searchTerm = searchInput.value.toLowerCase();
        const sortBy = sortSelect.value;
        activeCategoryFilter = categorySelect.value;
        let tempPosts = [...allPosts];
        
        if (mainTitle.textContent === 'Bookmarked Articles') {
            const bookmarkedIds = Object.entries(userInteractions)
                .filter(([, value]) => value.bookmarked)
                .map(([key]) => parseInt(key));
            tempPosts = allPosts.filter(p => bookmarkedIds.includes(p.id));
        }

        if (activeAuthorFilter !== 'all') tempPosts = tempPosts.filter(p => p.authorId === parseInt(activeAuthorFilter));
        if (activeTagFilter !== 'all') tempPosts = tempPosts.filter(p => p.tags.includes(activeTagFilter));
        if (activeCategoryFilter !== 'all') tempPosts = tempPosts.filter(p => p.category === activeCategoryFilter);

        if (searchTerm) tempPosts = tempPosts.filter(p => p.title.toLowerCase().includes(searchTerm));
        
        switch (sortBy) {
            case 'trending': tempPosts.sort((a, b) => (b.views || 0) - (a.views || 0)); break;
            case 'oldest': tempPosts.sort((a, b) => new Date(a.date) - new Date(b.date)); break;
            default: tempPosts.sort((a, b) => new Date(b.date) - new Date(a.date)); break;
        }
        filteredPosts = tempPosts;
        postsGrid.innerHTML = '';
        currentPage = 1;
        document.getElementById('no-results').classList.toggle('hidden', filteredPosts.length > 0);
        loadMorePosts();
    }
    
    const observer = new IntersectionObserver((entries) => {
        if (entries[0].isIntersecting) loadMorePosts();
    }, { rootMargin: "200px" });

    function handleGridClick(e) {
        const postCard = e.target.closest('.post-card');
        if (!postCard) return;
        const postId = parseInt(postCard.dataset.id);
        const post = allPosts.find(p => p.id === postId);
        
        if (!post) {
            console.error("Post not found with ID:", postId);
            return;
        }
        
        if (e.target.closest('.add-reaction-btn')) {
            toggleEmojiPicker(e.target.closest('.add-reaction-btn'), postId);
            return;
        }

        if (!userInteractions[postId]) userInteractions[postId] = {};
        const interaction = userInteractions[postId];
        let needsRender = true;

        if (e.target.closest('.like-btn')) {
            post.likes += interaction.liked ? -1 : 1;
            if (interaction.disliked) { post.dislikes--; interaction.disliked = false; }
            interaction.liked = !interaction.liked;
        } else if (e.target.closest('.dislike-btn')) {
            post.dislikes += interaction.disliked ? -1 : 1;
            if (interaction.liked) { post.likes--; interaction.liked = false; }
            interaction.disliked = !interaction.disliked;
        } else if (e.target.closest('.bookmark-btn')) {
            interaction.bookmarked = !interaction.bookmarked;
        } else if (e.target.closest('.edit-btn')) {
            openPostModal(post);
            needsRender = false;
        } else if (e.target.closest('.delete-btn')) {
            allPosts = allPosts.filter(p => p.id !== postId);
            saveData(postsKey, allPosts);
            applyFiltersAndSort();
            return;
        } else if (e.target.closest('.post-title-link, .comment-btn')) {
            const views = JSON.parse(localStorage.getItem(viewsKey)) || {};
            const newViewCount = (post.views || 0) + 1;
            post.views = newViewCount;
            views[post.id] = newViewCount;
            saveData(viewsKey, views);

            const viewCountElement = postCard.querySelector('.view-count');
            if (viewCountElement) {
                viewCountElement.textContent = post.views;
            }

            let recent = JSON.parse(localStorage.getItem(recentKey)) || [];
            recent = [postId, ...recent.filter(id => id !== postId)].slice(0, 5);
            saveData(recentKey, recent);

            window.location.hash = `post/${postId}`;
            renderSinglePost(post);
            needsRender = false;
        } else {
            needsRender = false;
        }

        if (needsRender) {
            saveData(postsKey, allPosts);
            saveData(interactionsKey, userInteractions);
            applyFiltersAndSort();
            renderWidgets();
        }
    }

    function openPostModal(post = null) {
        const form = document.getElementById('post-form');
        form.reset();
        quill.root.innerHTML = '';
        imageBase64 = '';
        audioBase64 = '';
        videoBase64 = '';

        let draft = loadDraft();
        if (!post && draft && (draft.title !== "Your Title Here" || quill.getText().trim().length > 1)) {
            if (confirm("You have an unsaved draft. Would you like to resume editing?")) {
                post = draft;
            } else {
                clearDraft();
            }
        }

        if (post) {
            document.getElementById('modal-title').textContent = 'Edit Post';
            document.getElementById('post-id').value = post.id || '';
            document.getElementById('post-type').value = post.type || 'standard';
            document.getElementById('post-category').value = post.category || categories[0];
            document.getElementById('post-title').value = post.title;
            document.getElementById('post-tags-input').value = post.tags ? post.tags.join(', ') : '';
            quill.root.innerHTML = post.content || '';
            
            imageBase64 = post.imageUrl || '';
            
            if (post.audioUrl && post.audioUrl.startsWith('data:audio')) {
                audioBase64 = post.audioUrl;
                document.getElementById('post-audio-url').value = '';
            } else {
                document.getElementById('post-audio-url').value = post.audioUrl || '';
                audioBase64 = '';
            }
            
            if (post.videoUrl && post.videoUrl.startsWith('data:video')) {
                videoBase64 = post.videoUrl;
                document.getElementById('post-video-url').value = '';
            } else {
                document.getElementById('post-video-url').value = post.videoUrl || '';
                videoBase64 = '';
            }

        } else {
            document.getElementById('modal-title').textContent = 'Create Post';
            document.getElementById('post-id').value = '';
            document.getElementById('post-type').value = 'standard';
            document.getElementById('post-category').value = categories[0];
        }
        handlePostTypeChange();
        postModal.classList.remove('opacity-0', 'pointer-events-none');
        renderPreview();
    }

    function handlePostFormSubmit(e) {
        e.preventDefault();
        const id = parseInt(document.getElementById('post-id').value);
        const title = document.getElementById('post-title').value;
        const content = quill.root.innerHTML;
        const tags = document.getElementById('post-tags-input').value.split(',').map(tag => tag.trim()).filter(Boolean);
        const type = document.getElementById('post-type').value;
        const category = document.getElementById('post-category').value;

        const postData = { 
            title, content, tags, type, category,
            audioUrl: document.getElementById('post-audio-url').value || audioBase64, 
            videoUrl: document.getElementById('post-video-url').value || videoBase64,
            imageUrl: imageBase64 || 'https://placehold.co/800x400/cccccc/ffffff?text=Image'
        };

        if (id) {
            const postIndex = allPosts.findIndex(p => p.id === id);
            if (postIndex > -1) {
                 allPosts[postIndex] = { ...allPosts[postIndex], ...postData };
            }
        } else {
            const newPost = {
                id: Date.now(), authorId: 1, featured: false, ...postData,
                date: new Date().toISOString(),
                likes: 0, dislikes: 0, reactions: {}, comments: [], views: 0
            };
            allPosts.unshift(newPost);
            userInteractions[newPost.id] = {};
        }
        
        postModal.classList.add('opacity-0', 'pointer-events-none');
        clearDraft();
        
        saveData(postsKey, allPosts);
        saveData(interactionsKey, userInteractions);
        applyFiltersAndSort();
        renderTags();
    }
    
    function handleImageUpload(e) {
        const file = e.target.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onloadend = () => {
            imageBase64 = reader.result;
            document.getElementById('image-file-name').textContent = file.name;
            removeImageBtn.classList.remove('hidden');
            renderPreview();
        };
        reader.readAsDataURL(file);
    }

    function handleAudioUpload(e) {
        const file = e.target.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onloadend = () => {
            audioBase64 = reader.result;
            document.getElementById('audio-file-name').textContent = file.name;
            removeAudioBtn.classList.remove('hidden');
            renderPreview();
        };
        reader.readAsDataURL(file);
    }

    function handleVideoUpload(e) {
        const file = e.target.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onloadend = () => {
            videoBase64 = reader.result;
            document.getElementById('video-file-name').textContent = file.name;
            removeVideoBtn.classList.remove('hidden');
            renderPreview();
        };
        reader.readAsDataURL(file);
    }

    function handlePostTypeChange() {
        const type = postTypeSelect.value;
        audioUploadContainer.classList.toggle('hidden', type !== 'audio');
        videoUploadContainer.classList.toggle('hidden', type !== 'video');
        renderPreview();
    }

    function updateProgressBar() {
        const element = singlePostModal;
        const scrollableHeight = element.scrollHeight - element.clientHeight;
        progressBar.style.width = scrollableHeight <= 0 ? '100%' : `${(element.scrollTop / scrollableHeight) * 100}%`;
    }

    function loadMorePosts() {
        const startIndex = (currentPage - 1) * postsPerPage;
        const endIndex = startIndex + postsPerPage;
        const postsToAppend = filteredPosts.slice(startIndex, endIndex);
        if (postsToAppend.length > 0) {
            renderPosts(postsToAppend);
            currentPage++;
        }
        loader.classList.toggle('hidden', endIndex >= filteredPosts.length);
    }

    function showSlide(index) {
        document.querySelectorAll('.carousel-slide').forEach((slide, i) => slide.style.opacity = i === index ? 1 : 0);
        document.querySelectorAll('.carousel-dot').forEach((dot, i) => dot.classList.toggle('bg-white', i === index));
    }

    function startCarousel(slideCount) {
        let currentIndex = 0;
        setInterval(() => {
            currentIndex = (currentIndex + 1) % slideCount;
            showSlide(currentIndex);
        }, 5000);
    }
    
    function toggleEmojiPicker(button, postId) {
        const existingPicker = document.querySelector('.emoji-picker');
        if (existingPicker) {
            existingPicker.remove();
            if (existingPicker.dataset.postId == postId) return;
        }

        const picker = document.createElement('div');
        picker.className = 'emoji-picker absolute bottom-full mb-2 left-0 z-10 bg-white dark:bg-gray-800 rounded-lg shadow-lg p-2 flex flex-wrap gap-2 w-64';
        picker.dataset.postId = postId;
        picker.innerHTML = availableReactions.map(emoji => 
            `<button class="emoji-select-btn text-xl" data-emoji="${emoji}">${emoji}</button>`
        ).join('');
        button.parentElement.appendChild(picker);
    }

    function handleReaction(postId, emoji) {
        const post = allPosts.find(p => p.id === postId);
        if (!post) return;
        if (!post.reactions) post.reactions = {};
        if (!userInteractions[postId]) userInteractions[postId] = {};

        const interaction = userInteractions[postId];
        const previousReaction = interaction.reacted;

        if (previousReaction === emoji) {
            post.reactions[emoji]--;
            if (post.reactions[emoji] <= 0) {
                delete post.reactions[emoji];
            }
            interaction.reacted = null;
        } else {
            if (previousReaction) {
                post.reactions[previousReaction]--;
                if (post.reactions[previousReaction] <= 0) {
                    delete post.reactions[previousReaction];
                }
            }
            post.reactions[emoji] = (post.reactions[emoji] || 0) + 1;
            interaction.reacted = emoji;
        }

        saveData(postsKey, allPosts);
        saveData(interactionsKey, userInteractions);
        applyFiltersAndSort();
    }
    
    function getYouTubeEmbedUrl(url) {
        if (!url) return null;
        let videoId;
        if (url.includes('youtu.be/')) {
            videoId = url.split('youtu.be/')[1].split('?')[0];
        } else if (url.includes('watch?v=')) {
            videoId = url.split('watch?v=')[1].split('&')[0];
        }
        return videoId ? `https://www.youtube.com/embed/${videoId}` : null;
    }

    // --- SPEECH RECOGNITION ---
    function setupSpeechRecognition() {
        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
        if (!SpeechRecognition) {
            document.querySelectorAll('.speech-btn').forEach(btn => btn.style.display = 'none');
            console.warn("Speech Recognition not supported in this browser.");
            return;
        }

        recognition = new SpeechRecognition();
        recognition.continuous = true;
        recognition.interimResults = true;
        recognition.lang = 'en-US';

        recognition.onresult = (event) => {
            let finalTranscript = '';
            for (let i = event.resultIndex; i < event.results.length; ++i) {
                if (event.results[i].isFinal) {
                    finalTranscript += event.results[i][0].transcript;
                }
            }

            if (speechTargetElement && finalTranscript) {
                if (speechTargetElement.id === 'post-title' || speechTargetElement.id === 'post-tags-input') {
                    speechTargetElement.value += finalTranscript + ' ';
                } else if (speechTargetElement.id === 'quill') {
                    const range = quill.getSelection(true);
                    quill.insertText(range.index, finalTranscript + ' ', 'user');
                }
            }
        };

        recognition.onstart = () => {
            isListening = true;
            updateMicButtons();
        };

        recognition.onend = () => {
            isListening = false;
            speechTargetElement = null;
            updateMicButtons();
        };

        recognition.onerror = (event) => {
            console.error('Speech recognition error', event.error);
            isListening = false;
            updateMicButtons();
        };
    }

    function toggleSpeechRecognition(target) {
        if (isListening) {
            recognition.stop();
        } else {
            speechTargetElement = target;
            recognition.start();
        }
    }

    function updateMicButtons() {
        const quillMic = document.querySelector('.ql-mic');
        speechTitleBtn.classList.toggle('listening', isListening && speechTargetElement?.id === 'post-title');
        speechTagsBtn.classList.toggle('listening', isListening && speechTargetElement?.id === 'post-tags-input');
        if (quillMic) {
            quillMic.classList.toggle('listening', isListening && speechTargetElement?.id === 'quill');
        }
    }

    // --- INITIALIZATION ---
    function initializeApp() {
        const toolbarOptions = [
            [{ 'header': [1, 2, false] }],
            ['bold', 'italic', 'underline'],
            [{ 'list': 'ordered'}, { 'list': 'bullet' }],
            ['link', 'clean'],
            ['mic'] // Custom button
        ];
        quill = new Quill('#editor-container', {
            modules: {
                toolbar: {
                    container: toolbarOptions,
                    handlers: { 'mic': () => toggleSpeechRecognition({id: 'quill'}) }
                }
            },
            theme: 'snow',
            placeholder: 'Write your masterpiece...'
        });
        const micIcon = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="18" height="18"><path fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3zM19 10v2a7 7 0 0 1-14 0v-2m7 9v4m-4-4h8"/></svg>`;
        document.querySelector('.ql-mic').innerHTML = micIcon;

        loadData();
        setupSpeechRecognition();
        
        if (localStorage.getItem('theme') === 'dark' || (!('theme' in localStorage) && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
            document.documentElement.classList.add('dark');
            themeToggleBtn.innerHTML = `<i data-feather="sun" class="text-secondary"></i>`;
        } else {
             themeToggleBtn.innerHTML = `<i data-feather="moon" class="text-secondary"></i>`;
        }

        renderAuthorFilters();
        renderTags();
        renderCategories();
        renderPostTypes();
        renderCarousel();
        applyFiltersAndSort();
        renderWidgets();
        if(loader) observer.observe(loader);

        // --- EVENT LISTENERS ---
        document.getElementById('create-post-btn').addEventListener('click', () => openPostModal());
        document.getElementById('submit-btn').addEventListener('click', () => document.getElementById('post-form').requestSubmit());
        document.getElementById('post-form').addEventListener('submit', handlePostFormSubmit);
        document.getElementById('cancel-btn').addEventListener('click', () => {
            clearDraft();
            postModal.classList.add('opacity-0', 'pointer-events-none');
        });
        closePostModalBtn.addEventListener('click', () => {
            postModal.classList.add('opacity-0', 'pointer-events-none');
        });
        postTypeSelect.addEventListener('change', handlePostTypeChange);
        postsGrid.addEventListener('click', handleGridClick);
        imageUploadInput.addEventListener('change', handleImageUpload);
        audioUploadInput.addEventListener('change', handleAudioUpload);
        videoUploadInput.addEventListener('change', handleVideoUpload);
        removeImageBtn.addEventListener('click', (e) => {
            e.preventDefault();
            imageBase64 = '';
            imageUploadInput.value = '';
            document.getElementById('image-file-name').textContent = 'Click to upload image';
            removeImageBtn.classList.add('hidden');
            renderPreview();
        });
        removeAudioBtn.addEventListener('click', (e) => {
            e.preventDefault();
            audioBase64 = '';
            audioUploadInput.value = '';
            document.getElementById('audio-file-name').textContent = 'Click to upload audio';
            removeAudioBtn.classList.add('hidden');
        });
        removeVideoBtn.addEventListener('click', (e) => {
            e.preventDefault();
            videoBase64 = '';
            videoUploadInput.value = '';
            document.getElementById('video-file-name').textContent = 'Click to upload video';
            removeVideoBtn.classList.add('hidden');
        });

        document.getElementById('post-form').addEventListener('input', renderPreview);
        quill.on('text-change', renderPreview);
        speechTitleBtn.addEventListener('click', () => toggleSpeechRecognition(document.getElementById('post-title')));
        speechTagsBtn.addEventListener('click', () => toggleSpeechRecognition(document.getElementById('post-tags-input')));
        
        singlePostModal.addEventListener('scroll', updateProgressBar);
        singlePostModal.addEventListener('click', (e) => {
            if (e.target.closest('#close-single-post')) {
                singlePostModal.classList.add('opacity-0', 'pointer-events-none');
                progressBar.style.display = 'none';
                window.location.hash = '';
            } else if (e.target.closest('.reply-btn')) {
                const replyButton = e.target.closest('.reply-btn');
                const commentThread = replyButton.closest('.comment-thread');
                const formContainer = commentThread.querySelector('.reply-form-container');
                
                formContainer.classList.toggle('hidden');
                if(!formContainer.classList.contains('hidden')) {
                    const postId = parseInt(e.target.closest('#single-post-panel').querySelector('.comment-form').dataset.postId);
                    const commentId = parseInt(replyButton.dataset.commentId);
                    formContainer.innerHTML = `
                        <form class="comment-form" data-post-id="${postId}" data-parent-id="${commentId}">
                            <textarea name="comment" class="w-full p-2 border rounded-lg card-bg text-main border-color" rows="2" placeholder="Write a reply..." required></textarea>
                            <button type="submit" class="mt-2 px-4 py-2 bg-indigo-600 text-white rounded-lg text-sm">Post Reply</button>
                        </form>
                    `;
                }
            } else if (e.target.closest('.comment-form')) {
                e.preventDefault();
                const form = e.target.closest('.comment-form');
                const postId = parseInt(form.dataset.postId);
                const parentId = form.dataset.parentId ? parseInt(form.dataset.parentId) : null;
                const text = form.querySelector('textarea').value;
                if (!text) return;

                const newComment = { id: Date.now(), parentId, author: 'Guest', text, reactions: {} };
                const post = allPosts.find(p => p.id === postId);
                post.comments.push(newComment);
                saveData(postsKey, allPosts);
                renderSinglePost(post);
                applyFiltersAndSort();
            } else if (e.target.closest('.edit-comment-btn')) {
                const commentThread = e.target.closest('.comment-thread');
                commentThread.querySelector('.comment-text-display').classList.add('hidden');
                commentThread.querySelector('.comment-edit-form').classList.remove('hidden');
            } else if (e.target.closest('.cancel-edit-btn')) {
                const commentThread = e.target.closest('.comment-thread');
                commentThread.querySelector('.comment-text-display').classList.remove('hidden');
                commentThread.querySelector('.comment-edit-form').classList.add('hidden');
            } else if (e.target.closest('.save-edit-btn')) {
                const commentThread = e.target.closest('.comment-thread');
                const postId = parseInt(e.target.closest('#single-post-panel').querySelector('.comment-form').dataset.postId);
                const commentId = parseInt(commentThread.dataset.commentId);
                const newText = commentThread.querySelector('textarea').value;
                
                const post = allPosts.find(p => p.id === postId);
                const comment = post.comments.find(c => c.id === commentId);
                comment.text = newText;
                saveData(postsKey, allPosts);
                renderSinglePost(post);
            } else if (e.target.closest('.delete-comment-btn')) {
                const commentThread = e.target.closest('.comment-thread');
                const postId = parseInt(e.target.closest('#single-post-panel').querySelector('.comment-form').dataset.postId);
                const commentId = parseInt(commentThread.dataset.commentId);

                const post = allPosts.find(p => p.id === postId);
                post.comments = post.comments.filter(c => c.id !== commentId && c.parentId !== commentId);
                saveData(postsKey, allPosts);
                renderSinglePost(post);
                applyFiltersAndSort();
            } else if (e.target.closest('#copy-link-btn')) {
                const button = e.target.closest('#copy-link-btn');
                const postId = e.target.closest('#single-post-panel').querySelector('.comment-form').dataset.postId;
                const urlToCopy = window.location.href.split('#')[0] + '#post/' + postId;
                
                const tempInput = document.createElement('textarea');
                tempInput.value = urlToCopy;
                document.body.appendChild(tempInput);
                tempInput.select();
                document.execCommand('copy');
                document.body.removeChild(tempInput);

                button.innerHTML = `<i data-feather="check" class="w-6 h-6 text-green-500"></i>`;
                feather.replace();
                setTimeout(() => {
                    button.innerHTML = `<i data-feather="link" class="w-6 h-6"></i>`;
                    feather.replace();
                }, 2000);
            }
        });

        themeToggleBtn.addEventListener('click', () => {
            document.documentElement.classList.toggle('dark');
            const isDarkMode = document.documentElement.classList.contains('dark');
            localStorage.setItem('theme', isDarkMode ? 'dark' : 'light');
            themeToggleBtn.innerHTML = `<i data-feather="${isDarkMode ? 'sun' : 'moon'}" class="text-secondary"></i>`;
            feather.replace();
        });

        searchInput.addEventListener('input', applyFiltersAndSort);
        sortSelect.addEventListener('change', applyFiltersAndSort);
        categorySelect.addEventListener('change', applyFiltersAndSort);

        authorFilterContainer.addEventListener('click', (e) => {
            if (e.target.classList.contains('author-filter-btn')) {
                document.querySelectorAll('.author-filter-btn').forEach(btn => btn.classList.remove('filter-btn-active'));
                e.target.classList.add('filter-btn-active');
                activeAuthorFilter = e.target.dataset.authorId === 'all' ? 'all' : parseInt(e.target.dataset.authorId);
                applyFiltersAndSort();
            }
        });
        
        tagsContainer.addEventListener('click', (e) => {
            if (e.target.classList.contains('tag-filter-btn')) {
                document.querySelectorAll('.tag-filter-btn').forEach(btn => btn.classList.remove('filter-btn-active'));
                e.target.classList.add('filter-btn-active');
                activeTagFilter = e.target.dataset.tag;
                applyFiltersAndSort();
            }
        });

        document.getElementById('home-link').addEventListener('click', (e) => {
            e.preventDefault();
            mainTitle.textContent = 'All Articles';
            activeAuthorFilter = 'all';
            activeTagFilter = 'all';
            categorySelect.value = 'all';
            searchInput.value = '';
            sortSelect.value = 'newest';
            document.querySelectorAll('.filter-btn').forEach(btn => btn.classList.remove('filter-btn-active'));
            document.querySelector('.author-filter-btn[data-author-id="all"]').classList.add('filter-btn-active');
            document.querySelector('.tag-filter-btn[data-tag="all"]').classList.add('filter-btn-active');
            applyFiltersAndSort();
        });

        showBookmarksBtn.addEventListener('click', () => {
            if (mainTitle.textContent === 'Bookmarked Articles') {
                document.getElementById('home-link').click();
            } else {
                mainTitle.textContent = 'Bookmarked Articles';
                applyFiltersAndSort();
            }
        });

        document.addEventListener('click', (e) => {
            const picker = document.querySelector('.emoji-picker');
            if (e.target.closest('.emoji-select-btn')) {
                const button = e.target.closest('.emoji-select-btn');
                const emoji = button.dataset.emoji;
                const picker = button.closest('.emoji-picker');
                const postId = parseInt(picker.dataset.postId);
                handleReaction(postId, emoji);
                picker.remove();
            } else if (picker && !e.target.closest('.add-reaction-btn')) {
                picker.remove();
            }
        });
        
        const checkUrlForPost = () => {
            const hash = window.location.hash;
            if (hash.startsWith('#post/')) {
                const postId = parseInt(hash.substring(6));
                const post = allPosts.find(p => p.id === postId);
                if (post) {
                    setTimeout(() => renderSinglePost(post), 100);
                }
            }
        };
        checkUrlForPost();

        feather.replace();
    }

    initializeApp();
});
