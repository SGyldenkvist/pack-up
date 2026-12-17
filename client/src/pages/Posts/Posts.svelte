<script>
    import { onMount } from 'svelte';
    import { fetchGet } from '../../util/fetch.js';
    import toastr from 'toastr';

    let posts = $state([]);

    onMount(async () => {
        await loadPosts();
    });

    async function loadPosts() {
        
        try {
            const result = await fetchGet('/posts');

            if (!Array.isArray(result.data)){
                toastr.error('Unable to load posts');
                return;
            }

            posts = result.data;

        } catch (error) {
            toastr.error('Unable to load posts. Please try again');
        }
        
    }


</script>

<h1>Feed</h1>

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