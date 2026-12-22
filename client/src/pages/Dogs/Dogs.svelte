<script>
    import { onMount } from 'svelte';
    import { fetchGet, fetchPost, fetchPut, fetchDelete } from '../../util/fetch.js';
    import toastr from 'toastr';
    import { formatDate } from '../../util/date.js';

    let dogs = $state([]);

    let name = $state('');
    let breed = $state('');
    let birthDate = $state('');
    let gender = $state('');
    let bio = $state('');

    let editingDogId = $state(null);

    let showForm = $state(false);


    onMount(async () => {
        await loadDogs();
    });


    function resetForm() {
        editingDogId = null;
        name = '';
        breed = '';
        birthDate = '';
        gender = '';
        bio = '';

        showForm = false;
    };


    function editDog(dog) {
        editingDogId = dog.id;

        name = dog.name;
        breed = dog.breed ?? '';
        birthDate = dog.birthDate ?? '';
        gender = dog.gender ?? '';
        bio = dog.bio ?? '';

        showForm = true;

        window.scrollTo(0,0);
    };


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

<div class="page-header">
    <h1>My dogs</h1>

    {#if !showForm}
        <button onclick={() => showForm = true}>+ Add dog</button>
    {/if}

</div>

{#if showForm}


<form class="form wide-form card" onsubmit={editingDogId === null ? createDog : updateDog}>

    <h2>{editingDogId === null ? 'Register your dog' : 'Edit your dog'}</h2>


    <div class="form-row">
        <div>
            <label for="name">Name</label>
            <input id="name" type="text" bind:value={name} required />
        </div>
        
        <div>
            <label for="breed">Breed</label>
            <input id="breed" type="text" bind:value={breed} />
        </div>
        
    </div>
    
    <div class="form-row">
        <div>
            <label for="birthDate">Birth date</label>
            <input id="birthDate" type="date" bind:value={birthDate} />
        </div>
        
        <div>
            <label for="gender">Gender</label>
            <select id="gender" bind:value={gender}>
                <option value="">Select gender</option>
                <option value="Male">Male</option>
                <option value="Female">Female</option>
            </select>
            
        </div>
        
    </div>

    
    <label for="bio">Bio</label>
    <textarea id="bio" bind:value={bio} ></textarea>

    <div class="actions">
        <button type="submit">{editingDogId === null ? 'Register dog' : 'Save changes'}</button>

        <button class="secondary" type="button" onclick={resetForm}>Cancel</button>
    
    </div>
    
</form>
{/if}

{#each dogs as dog (dog.id)}

<article class="card content-card">
    <div class="card-header">
        <h2>{dog.name}</h2>

        <div class="actions">
            <button class="secondary" onclick={() => editDog(dog)}>Edit</button>
            <button class="danger" onclick={() => deleteDog(dog.id)}>Delete</button>
        </div>
        
    </div>
    
    <p class="card-meta">{dog.breed}</p>
    
    {#if dog.birthDate || dog.gender}
    <div class="details">
        {#if dog.birthDate}
            <p>Birth date: {formatDate(dog.birthDate)}</p>
        {/if}

        {#if dog.gender}
            <p>Gender: {dog.gender}</p>
        {/if}

    </div>
    {/if}
    
    <p>{dog.bio}</p>

</article>
    
{/each}