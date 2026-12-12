
<script>
    import { isAuthenticated } from '../../stores/authenticationStore.js';
    
</script>

<h1>Welcome to PackUp</h1>
<p>Find your pack.</p>
<p>Socialize your dog and connect with other dog owners.</p>

{#if $isAuthenticated === true}
    <p>You are successfully logged in.</p>
{:else if $isAuthenticated === false}
    <p>Log in or sign up to get started.</p>
{/if}