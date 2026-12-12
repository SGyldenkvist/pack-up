
<script>
    import { isAuthenticated } from '../../stores/authenticationStore.js';
    
</script>

<h1>Home</h1>
<p>Welcome to my fullstack auth system</p><br>

{#if $isAuthenticated === true}
    <p>You are successfully logged in.</p>
{:else if $isAuthenticated === false}
    <p>Log in or sign up to get started.</p>
{/if}