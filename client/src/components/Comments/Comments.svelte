<script>
    import { onMount } from 'svelte';
    import { fetchGet, fetchPost, fetchPut, fetchDelete } from '../../util/fetch.js';
    import toastr from 'toastr';
    import { socket } from '../../util/socket.js';


    const { postId, currentUserId } = $props();

    let comments = $state([]);
    let content = $state('');

    let editingCommentId = $state(null);

    onMount(() => {

        socket.on('commentChanged', handleCommentChanged);

        loadComments();

        return () => {
            socket.off('commentChanged', handleCommentChanged);
        };
    });

    function handleCommentChanged(data) {
        if (data.postId === postId) {
            loadComments();
        }
    };

    function editComment(comment) {
        editingCommentId = comment.id;
        content = comment.content;
    };

    function resetForm(){
        editingCommentId = null;
        content = '';
    };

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
                
                resetForm();

                await loadComments();

            } else {
                toastr.error(result.data);
            }

        } catch (error) {
            toastr.error('Unable to create comment');
        }
    };

    async function updateComment(event) {

        event.preventDefault();

        try {
            const result = await fetchPut(`/posts/${postId}/comments/${editingCommentId}`, { content });

            if (result.data === 'Comment updated successfully') {
                toastr.success(result.data);

                resetForm();

                await loadComments();
            
            } else {
                toastr.error(result.data);
            }
            
        } catch (error) {
            toastr.error('Unable to update comment');
        }

    };


    async function deleteComment(commentId) {
        const confirmed = window.confirm('Are you sure you want to delete this comment?');

        if (!confirmed) {
            return;
        }

        try {
            const result = await fetchDelete(`/posts/${postId}/comments/${commentId}`);

            if (result.data === 'Comment deleted successfully'){
                toastr.success(result.data);

                if (editingCommentId === commentId){
                    resetForm();
                }

                await loadComments();

            } else {
                toastr.error(result.data);
            }
        } catch (error) {
            toastr.error('Unable to delete comment');
        }
    };


</script>

<hr>
<h3>Comments</h3>

{#each comments as comment (comment.id)}
    <div class="details comment">

        <div class="card-header">
            <p><strong>{comment.authorName}</strong></p>

            {#if currentUserId === comment.userId}
                <div class="actions">
                    {#if editingCommentId !== comment.id}
                        <button class="secondary" onclick={() => editComment(comment)}>Edit</button>
                    {/if}
                    
                    <button class="danger" onclick={() => deleteComment(comment.id)}>Delete</button>
                </div> 
            {/if}
        </div>

        {#if editingCommentId === comment.id}

            <form class="form comment-form" onsubmit={updateComment}>
                <label>
                    Edit comment
                    <textarea bind:value={content} required></textarea>
                </label>

                <div class="actions">

                    <button type="submit">Save changes</button>

                    <button class="secondary" type="button" onclick={resetForm}>Cancel</button>

                    </div>
            </form>
        {:else} 
            <p>{comment.content}</p>

        {/if}
    </div>
    
{/each}

{#if editingCommentId === null}

    <form class="form comment-form" onsubmit={createComment}>
        <label>
            Write a comment
            <textarea bind:value={content} required></textarea>
        </label>


        <button type="submit">Post comment</button>

    </form>

{/if}

