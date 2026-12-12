<script>
    import { isAuthenticated } from '../stores/authenticationStore.js';
    import { navigate } from 'svelte-routing';

    let { children } = $props();

    $effect(() => {
        if ($isAuthenticated === false) {
            navigate('/login', { replace: true});
        }
    });
</script>

{#if $isAuthenticated === null}
    <p>Loading...</p>
{:else if $isAuthenticated === true}
    {@render children()}
{/if}