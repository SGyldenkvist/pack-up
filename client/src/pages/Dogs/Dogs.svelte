<script>
    import { onMount } from 'svelte';
    import { fetchGet, fetchPost } from '../../util/fetch.js';
    import toastr from 'toastr';

    let dogs = $state([]);

    let name = $state('');
    let breed = $state('');
    let birth_date = $state('');
    let gender = $state('');
    let bio = $state('');

    onMount(async () => {
        await loadDogs();
    });

    async function loadDogs() {
        try {
            const result = await fetchGet('/dogs');

            if (!Array.isArray(result.data)){
                toastr.error('Unable to load dogs.');
                return;
            }

            dogs = result.data;
        } catch (error) {
            toastr.error('Unable to load dogs. Please try again')
        }
    };

    async function createDog(event) {
        event.preventDefault();

        try{
            const result = await fetchPost('/dogs', { name, breed, birth_date, gender, bio });

            if (result.data === 'Dog was successfully created'){
                toastr.success(result.data);

                name ='';
                breed = '';
                birth_date = '';
                gender = '';
                bio = '';

                await loadDogs();

            } else {
                toastr.error(result.data);
            }

        } catch (error) {
            toastr.error('Unable to register dog. Please try again.')

        }

        
        
    };
    

   
</script>
<h1>My dogs</h1>

<h2>Register your dog</h2>

<form class="auth-form" onsubmit={createDog}>

    <label for="name">Name</label>
    <input id="name" type="text" bind:value={name} required />

    <label for="breed">Breed</label>
    <input id="breed" type="text" bind:value={breed} />

    <label for="birth_date">Birth date</label>
    <input id="birth_date" type="date" bind:value={birth_date} />

    <label for="gender">Gender</label>
    <input id="gender" type="text" bind:value={gender} />

    <label for="bio">Bio</label>
    <textarea id="bio" bind:value={bio} ></textarea>


    <button type="submit">Register dog</button>

</form>

{#each dogs as dog (dog.id)}
    <h2>{dog.name}</h2>
    <p>{dog.breed}</p>
    <p>{dog.birth_date}</p>
    <p>{dog.gender}</p>
    <p>{dog.bio}</p>
{/each}