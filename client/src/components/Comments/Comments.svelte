<script>
    import { onMount } from 'svelte';
    import { fetchGet, fetchPost } from '../../util/fetch.js';
    import toastr from 'toastr';
    import { socket } from '../../util/socket.js';


    const { postId } = $props();

    let comments = $state([]);
    let content = $state('');

    onMount(() => {

        socket.on('commentCreated', handleCommentCreated);

        loadComments();

        return () => {
            socket.off('commentCreated', handleCommentCreated);
        };
    });

    function handleCommentCreated(data) {
        if (data.postId === postId) {
            loadComments();
        }
    }

    async function loadComments() {
        try {
            const result = await fetchGet(`/posts/${postId}/comments`);

            if (!Array.isArray(result.data)) {
                toastr.error('Unable to load comments');
                return;
            }

            comments = result.data;
        
        } catch (error) {
            toastr.error('Unable to load comments');
        }
    };

    async function createComment(event) {
        event.preventDefault();

        try {
            const result = await fetchPost(`/posts/${postId}/comments`, {
                content 
            });

            if (result.data === 'Comment created successfully') {
                toastr.success(result.data);
                content = '';
                await loadComments();
            } else {
                toastr.error(result.data);
            }
        } catch (error) {
            toastr.error('Unable to create comment');
        }
    }

</script>

<hr>
<h3>Comments</h3>

{#each comments as comment (comment.id)}
    <div class="details comment">
        <p><strong>{comment.authorName}</strong></p>
        <p>{comment.content}</p>
    </div>
    
{/each}

<form class="form comment-form" onsubmit={createComment}>
    <label>
        Write a comment
        <textarea bind:value={content} required></textarea>
    </label>

    <button type="submit">Post comment</button>
</form>