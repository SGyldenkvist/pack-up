<script>
    import { Link } from 'svelte-routing';
    import { checkAuthentication, isAuthenticated } from '../../stores/authenticationStore.js';
    import { fetchPost } from '../../util/fetch.js';
    import toastr from 'toastr'; 



    async function logout() {
      const result = await fetchPost('/auth/logout', {});
      await checkAuthentication();

      if ($isAuthenticated === false && result.data === 'Logout successful'){
        toastr.success(result.data);
      } else {
        toastr.error('Logout failed');
      }
      
    };
</script>

<header>

    <Link to="/">
        <img src="/favicon.svg" alt="" width="32" />
        PackUp
    </Link>

    <nav>

        {#if $isAuthenticated === true}
        <Link to="/posts">Feed</Link>
        <Link to="/profile">My profile</Link>
        <Link to="/dogs">My dogs</Link>
        <button onclick={logout}>Logout</button>
        {:else if $isAuthenticated === false}
        <Link to="/login">Login</Link>
        <Link to="/signup">Sign up</Link>
        {/if}
        

    </nav>

</header>

