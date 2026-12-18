<script>
    import { Router, Route } from 'svelte-routing';
    import Home from './pages/Home/Home.svelte';
    import Login from './pages/Login/Login.svelte';
    import Signup from './pages/Signup/Signup.svelte';
    import { onMount } from 'svelte';
    import { checkAuthentication, isAuthenticated } from './stores/authenticationStore.js';
    import PrivateRoute from './components/PrivateRoute.svelte';
    import Profile from './pages/Profile/Profile.svelte';
    import Dogs from './pages/Dogs/Dogs.svelte';
    import Posts from './pages/Posts/Posts.svelte';
    import { socket } from './util/socket.js';
    import Header from './components/Header/Header.svelte';
    import Footer from './components/Footer/Footer.svelte';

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
 

</script>

<Router {url}>

  <Header />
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

  <Footer />
</Router>