
<script>
    import { isAuthenticated } from '../../stores/authenticationStore.js';
    import { Link } from 'svelte-routing';
    import Login from '../Login/Login.svelte';

    
</script>

<section class="home">

    <img src="/favicon.svg" alt="" width="80" />
    
    <h1>Welcome to PackUp</h1>
    <p>Find your pack.</p>
    <p>Socialize your dog and connect with other dog owners.</p>

    {#if $isAuthenticated === true}
        <Link class="button-link" to="/posts">Go to feed</Link>
    {:else if $isAuthenticated === false}
        <div class="actions">
            <Link class="button-link" to="/signup">Sign up</Link>
            <Link class="button-link secondary" to="/login">Login</Link>
        </div>
        
    {/if}
</section>
