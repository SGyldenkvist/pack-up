<script>
    import { fetchPost } from '../../util/fetch.js';
    import { navigate } from 'svelte-routing';
    import toastr from 'toastr';
    import { checkAuthentication, isAuthenticated } from '../../stores/authenticationStore.js';

    let email = $state('');
    let password = $state('');
    let confirmPassword = $state('');
    let name = $state('');

    async function signup(){
        if (password !== confirmPassword){
            toastr.error('Passwords do not match');
            return;
        }

        const result = await fetchPost('/auth/signup', { email, password, name });

        if (result.data === 'Account created successfully'){
            toastr.success(result.data);

            const loginResult = await fetchPost('/auth/login', { email, password});

            await checkAuthentication();

            if ($isAuthenticated === true && loginResult.data === 'Login successful'){
                navigate('/dashboard', { replace: true });
            } else {
                toastr.warning('Account created. Please log in.');
                navigate('/login', { replace: true });
            }

        } else {
            toastr.error(result.data);
            password = '';
            confirmPassword = '';
        };
    };

</script>

<h1>Sign up</h1>

<div class="auth-form">

    <label for="name">Profile name</label>
    <input id="name" type="text" bind:value={name}>

    <label for="email">Email</label>
    <input id="email" type="email" bind:value={email}>

    <label for="password">Password</label>
    <input id="password" type="password" bind:value={password}>

    <label for="confirmPassword">Confirm password</label>
    <input id="confirmPassword" type="password" bind:value={confirmPassword}>

    <button onclick={signup}>Sign up</button>

</div>

