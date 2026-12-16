<script>
    import { onMount } from 'svelte';
    import { fetchGet } from '../../util/fetch.js';
    import toastr from 'toastr';

    let dogs = $state([]);

    onMount(async () => {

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
    });

   
</script>
<h1>My dogs</h1>

{#each dogs as dog (dog.id)}
    <h2>{dog.name}</h2>
    <p>{dog.breed}</p>
    <p>{dog.birth_date}</p>
    <p>{dog.gender}</p>
    <p>{dog.bio}</p>
{/each}