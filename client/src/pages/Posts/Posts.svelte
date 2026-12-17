<script>
    import { onMount } from 'svelte';
    import { fetchGet, fetchPost } from '../../util/fetch.js';
    import toastr from 'toastr';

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

    onMount(async () => {
        await loadPosts();
        await loadCategories();
        await loadDogs();
    });

    function resetForm() {
        categoryId = null;
        title = '';
        description = '';
        location = '';
        startAt = '';
        endAt = '';
        dogIds = [];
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

    




</script>

<h1>Feed</h1>
<h2>Create a post</h2>
<form class="auth-form" onsubmit={createPost}>

    <label for="title">Title</label>
    <input id="title" bind:value={title} required>

    <label for="description">Description</label>
    <textarea id="description" bind:value={description} required></textarea>

    <label for="location">Location</label>
    <input id="location" bind:value={location} required>

    <label for="category">Category</label>
    <select id="category" bind:value={categoryId} required >
        <option value={null} disabled>Select a category</option>

        {#each categories as category (category.id)}
            <option value={category.id}>{category.name}</option>
        {/each}

    </select>

    <label for="startAt">Start date and time</label>
    <input id="startAt" type="datetime-local" bind:value={startAt} />

    <label for="endAt">End date and time</label>
    <input id="endAt" type="datetime-local" bind:value={endAt} />


    <fieldset>
        <legend>Select your dogs</legend>

        {#each dogs as dog (dog.id)}
            <label>
                <input type="checkbox" value={dog.id} bind:group={dogIds} />
                {dog.name}
            </label>
        {/each}
    </fieldset>

    <button type="submit">Create post</button>

</form>


{#each posts as post (post.id)}
    <article>
        <h2>{post.title}</h2>
        <p>{post.authorName}</p>
        <p>{post.categoryName}</p>
        <p>{post.description}</p>
        <p>{post.location}</p>

        {#if post.startAt}
            <p>Start: {post.startAt}</p>
        {/if}

        {#if post.endAt}
            <p>End: {post.endAt}</p>
        {/if}

        <h3>Dogs</h3>
        {#each post.dogs as dog (dog.id)}
            <p>{dog.name} - {dog.breed}</p>

        {/each}

    </article>
    

    
{/each}