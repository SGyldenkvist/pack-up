<script>
    import { onMount }from 'svelte';
    import { fetchGet, fetchPut, fetchDelete } from '../../util/fetch.js';
    import { checkAuthentication } from '../../stores/authenticationStore.js';
    import toastr from 'toastr';

    let name = $state('');
    let bio = $state('');
    let location = $state('');
    let profileLoaded = $state(false);


    onMount(async () => {

        try {
            const result = await fetchGet('/users/me');

            if (typeof result.data?.name !== 'string') {
                toastr.error('Unable to load profile.');
                return;
            }

            name = result.data.name;
            bio = result.data.bio ?? '';
            location = result.data.location ?? '';
            profileLoaded = true;
        } catch (error){
            toastr.error('Unable to load profile. Please try again.');
        }
        
    });

    async function updateProfile(event) {
        event.preventDefault();

        try {
            const result = await fetchPut('/users/me', { name, bio, location});

            if (result.data === 'Profile updated successfully'){
                toastr.success(result.data);
            } else {
                toastr.error(result.data);
            }

        } catch (error) {

            toastr.error('Unable to update profile. Please try again.');

        }
        
    };

    async function deleteAccount(){

        const confirmed = window.confirm('Are you sure you want to delete your account? This action cannot be undone.');

        if (!confirmed){
            return;
        }

        try {
            const result = await fetchDelete('/users/me');
        
            if (result.data === 'Account deleted successfully'){
                toastr.success(result.data);
            } else {
                toastr.error(result.data);
            }

            await checkAuthentication();

        } catch (error){
            toastr.error('Unable to confirm deletion. Please check your account status.');
        }

    };

</script>
<h1>My profile</h1>

<form class="form" onsubmit={updateProfile}>
    <label for="name">Name</label>
    <input id="name" type="text" bind:value={name} />

    <label for="bio">Bio</label>
    <textarea id="bio" bind:value={bio} ></textarea>

    <label for="location">Location</label>
    <input id="location" type="text" bind:value={location} />

    <button type="submit" disabled={!profileLoaded}>Save changes</button>

</form>
<button class="danger" type="button" onclick={deleteAccount} disabled={!profileLoaded}>Delete account</button>


