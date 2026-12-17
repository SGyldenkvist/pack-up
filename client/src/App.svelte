<script>
    import { Router, Route, Link } from 'svelte-routing';
    import Home from './pages/Home/Home.svelte';
    import Login from './pages/Login/Login.svelte';
    import Signup from './pages/Signup/Signup.svelte';
    import { onMount } from 'svelte';
    import { checkAuthentication, isAuthenticated } from './stores/authenticationStore.js';
    import { fetchPost } from './util/fetch.js';
    import PrivateRoute from './components/PrivateRoute.svelte';
    import toastr from 'toastr';
    import Profile from './pages/Profile/Profile.svelte';
    import Dogs from './pages/Dogs/Dogs.svelte';
    import Posts from './pages/Posts/Posts.svelte';
    import { socket } from './util/socket.js';

    $effect(() => {
      if ($isAuthenticated === true) {
        socket.connect();
      } else {
        socket.disconnect();
      }
    });

    const url = '';

    onMount(async () => {
      await checkAuthentication();
    });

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

<Router {url}>

  <nav>
    <Link to="/">Home</Link>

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


  <div>
    <Route path="/"><Home /></Route>
    <Route path="/login"><Login /></Route>

    <Route path="/signup"><Signup /></Route>
    
    <Route path="/posts">
      <PrivateRoute>
        <Posts />
      </PrivateRoute>
    </Route>

    <Route path="/profile">
      <PrivateRoute>
        <Profile />
      </PrivateRoute>
    </Route>

    <Route path="/dogs">
      <PrivateRoute>
        <Dogs />
      </PrivateRoute>
    </Route>

  </div>
</Router>