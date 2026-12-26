<script>
    import { onMount } from 'svelte';
    import { fetchGet, fetchPost, fetchPut, fetchDelete } from '../../util/fetch.js';
    import toastr from 'toastr';
    import Comments from '../../components/Comments/Comments.svelte';
    import formatDateTime from '../../util/date.js';

    let posts = $state([]);

    let categories = $state([]);
    let dogs = $state([]);

    let categoryId = $state(null);
    let title = $state('');
    let description = $state('');
    let location = $state('');
    let startAt = $state('');
    let endAt = $state('');
    let dogIds = $state([]);

    let editingPostId = $state(null);
    let currentUserId = $state(null);

    let showForm = $state(false);


    onMount(async () => {
        await loadPosts();
        await loadCategories();
        await loadDogs();
        await loadCurrentUser();
    });

    function resetForm() {
        editingPostId = null;
        categoryId = null;
        title = '';
        description = '';
        location = '';
        startAt = '';
        endAt = '';
        dogIds = [];

        showForm = false;
    };

    function editPost(post) {
        showForm = true;
        editingPostId = post.id;

        categoryId = post.categoryId;
        title = post.title;
        description = post.description;
        location = post.location;
        startAt = post.startAt ?? '';
        endAt = post.endAt ?? '';
        dogIds = post.dogs.map(dog => dog.id);

        window.scrollTo(0, 0);
    };

    async function loadPosts() {
        
        try {
            const result = await fetchGet('/posts');

            if (!Array.isArray(result.data)){
                toastr.error('Unable to load posts. Please try again');
                return;
            }

            posts = result.data;

        } catch (error) {
            toastr.error('Could not access posts');
        }
        
    };


    async function loadCategories(){

        try {
            const result = await fetchGet('/categories');
            
            if (!Array.isArray(result.data)){
                toastr.error('Could not load categories');
                return;
            }

            categories = result.data;

        } catch (error) {
            toastr.error('Could not access categories');
        }
        
    };

    async function loadDogs() {
        try {
            const result = await fetchGet('/dogs');

            if (!Array.isArray(result.data)){
                toastr.error('Unable to load dogs.');
                return;
            }

            dogs = result.data;
        } catch (error) {
            toastr.error('Unable to load dogs')
        }
    };

    async function createPost(event) {
        event.preventDefault();

        try {
            const result = await fetchPost('/posts', {
                categoryId, 
                title,
                description,
                location,
                startAt: startAt || null,
                endAt: endAt || null,
                dogIds
            });

            if (result.data === 'Post created successfully') {
                toastr.success(result.data);

                resetForm();

                await loadPosts();

            } else {
                toastr.error(result.data);
            }
        } catch (error) {
            toastr.error('Unable to create post');
        }
    };

    async function loadCurrentUser(){
        
        try {
            const result = await fetchGet('/users/me');

            if (!Number.isInteger(result.data?.id)) {
                toastr.error('Unable to load current user');
                return;
            }

            currentUserId = result.data.id;

        } catch (error) {
            toastr.error('Unable to access current user');
        }

    };

    async function updatePost(event) {
        event.preventDefault();

        try {
            const result = await fetchPut(`/posts/${editingPostId}`, {
                categoryId,
                title,
                description,
                location,
                startAt: startAt || null,
                endAt: endAt || null,
                dogIds
            });

            if (result.data === 'Post updated successfully') {
                toastr.success(result.data);

                resetForm();

                await loadPosts();
            } else {
                toastr.error(result.data);
            }
        
        } catch (error) {
            toastr.error('Unable to update post');
        }
    };

    async function deletePost(postId) {
        const confirmed = window.confirm('Are you sure you want to delete this post?');

        if (!confirmed) {
            return;
        }

        try {
            const result = await fetchDelete(`/posts/${postId}`);

            if (result.data === 'Post deleted successfully') {
                toastr.success(result.data);

                if (editingPostId === postId) {
                    resetForm();
                }

                await loadPosts();
            } else {
                toastr.error(result.data);
            }
        } catch (error) {
            toastr.error('Unable to delete post');
        }
    };

    




</script>

<div class="page-header">

    <h1>Feed</h1>

    {#if !showForm}
        <button onclick={() => showForm = true}>+ Create post</button>
    {/if}
</div>

{#if showForm}
    <form class="form wide-form card" onsubmit={editingPostId === null ? createPost : updatePost}>
        
        <h2>{editingPostId === null ? 'Create a post' : 'Edit post'}</h2>

        <div class="form-row">

            <div>
                <label for="title">Title</label>
                <input id="title" bind:value={title} required>
            </div>

            <div>
                <label for="category">Category</label>
                <select id="category" bind:value={categoryId} required >
                    <option value={null} disabled>Select a category</option>

                    {#each categories as category (category.id)}
                        <option value={category.id}>{category.name}</option>
                    {/each}

                </select>

            </div>

        </div>

        <label for="description">Description</label>
        <textarea id="description" bind:value={description} required></textarea>

        <label for="location">Location</label>
        <input id="location" bind:value={location} required>


        <div class="form-row">

            <div>
                <label for="startAt">Start date and time</label>
                <input id="startAt" type="datetime-local" bind:value={startAt} />
            </div>

            <div>
                <label for="endAt">End date and time</label>
                <input id="endAt" type="datetime-local" bind:value={endAt} />
            </div>

        </div>

    
        

        <fieldset>
            <legend>Select your dogs</legend>

            {#each dogs as dog (dog.id)}
                <label>
                    <input type="checkbox" value={dog.id} bind:group={dogIds} />
                    {dog.name}
                </label>
            {/each}
        </fieldset>

        <div class="actions">

            <button type="submit">
            {editingPostId === null ? 'Create post' : 'Save changes'}
            </button>

            <button class="secondary" type="button" onclick={resetForm}>Cancel</button>

        </div>
        
    </form>
{/if}


{#each posts as post (post.id)}
    <article class="card content-card">

        <div class="card-header">

            <h2>{post.title}</h2>

            {#if currentUserId === post.userId}
                <div class="actions">
                    <button class="secondary" onclick={() => editPost(post)}>Edit</button>
                    <button class="danger" onclick={() => deletePost(post.id)}>Delete</button>
                </div> 
            {/if}

        </div>

        <p class="card-meta">{post.authorName} · {post.categoryName}</p>
        <p class ="post-description">{post.description}</p>
        
        <div class="details">
            <p>Location: {post.location}</p>

            {#if post.startAt}
                <p>Start: {formatDateTime(post.startAt)}</p>
            {/if}

            {#if post.endAt}
                <p>End: {formatDateTime(post.endAt)}</p>
            {/if}

        </div>
        

        <h3>Dogs</h3>
        {#each post.dogs as dog (dog.id)}
            <p>{dog.name} - {dog.breed}</p>

        {/each}


        
        <Comments postId={post.id} currentUserId={currentUserId} />

    </article>
    

    
{/each}