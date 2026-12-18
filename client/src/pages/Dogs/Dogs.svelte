<script>
    import { onMount } from 'svelte';
    import { fetchGet, fetchPost, fetchPut, fetchDelete } from '../../util/fetch.js';
    import toastr from 'toastr';

    let dogs = $state([]);

    let name = $state('');
    let breed = $state('');
    let birthDate = $state('');
    let gender = $state('');
    let bio = $state('');

    let editingDogId = $state(null);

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
            const result = await fetchPost('/dogs', { name, breed, birthDate, gender, bio });

            if (result.data === 'Dog was successfully created'){
                toastr.success(result.data);

                resetForm();

                await loadDogs();

            } else {
                toastr.error(result.data);
            }

        } catch (error) {
            toastr.error('Unable to register dog. Please try again.')

        }

        
        
    };

    function editDog(dog) {
        editingDogId = dog.id;

        name = dog.name;
        breed = dog.breed ?? '';
        birthDate = dog.birthDate ?? '';
        gender = dog.gender ?? '';
        bio = dog.bio ?? '';
    };

    async function updateDog(event) {
        event.preventDefault();

        try{
            const result = await fetchPut(`/dogs/${editingDogId}`, { name, breed, birthDate, gender, bio});

            if (result.data === 'Dog updated successfully'){
                toastr.success(result.data);

                resetForm();

                await loadDogs();

            } else {
                toastr.error(result.data);
            }

        } catch (error) {
            toastr.error('Unable to update dog. Please try again.')

        
        }
    };

    function resetForm() {
        editingDogId = null;
        name = '';
        breed = '';
        birthDate = '';
        gender = '';
        bio = '';
    };

    async function deleteDog(dogId) {
        const confirmed = window.confirm('Are you sure you want to delete this dog?');

        if (!confirmed){ 
            return; 
        }

        try {
            const result = await fetchDelete(`/dogs/${dogId}`);

            if (result.data === 'Dog deleted successfully') {
                toastr.success(result.data);

                if (editingDogId === dogId) {
                    resetForm();
                }
                await loadDogs();
            } else {
                toastr.error(result.data);
            }
        } catch (error) {
            toastr.error('Unable to delete dog. Please try again');
        }
    };
    

   
</script>
<h1>My dogs</h1>

<h2>{editingDogId === null ? 'Register your dog' : 'Edit your dog'}</h2>

<form class="form" onsubmit={editingDogId === null ? createDog : updateDog}>

    <label for="name">Name</label>
    <input id="name" type="text" bind:value={name} required />

    <label for="breed">Breed</label>
    <input id="breed" type="text" bind:value={breed} />

    <label for="birthDate">Birth date</label>
    <input id="birthDate" type="date" bind:value={birthDate} />

    <label for="gender">Gender</label>
    <input id="gender" type="text" bind:value={gender} />

    <label for="bio">Bio</label>
    <textarea id="bio" bind:value={bio} ></textarea>


    <button type="submit">{editingDogId === null ? 'Register dog' : 'Save changes'}</button>

    {#if editingDogId !== null}
        <button type="button" onclick={resetForm}>Cancel</button>
    {/if}

</form>

{#each dogs as dog (dog.id)}
    <h2>{dog.name}</h2>
    <p>{dog.breed}</p>
    <p>{dog.birthDate}</p>
    <p>{dog.gender}</p>
    <p>{dog.bio}</p>
    <button class="secondary" type="button" onclick={() => editDog(dog)}>Edit</button>
    <button class="danger" type="button" onclick={() => deleteDog(dog.id)}>Delete</button>
{/each}