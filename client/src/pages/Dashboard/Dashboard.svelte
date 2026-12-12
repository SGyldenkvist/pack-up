<script>
    import { onMount } from 'svelte';
    import  {fetchGet } from '../../util/fetch.js';

    let message = $state('');

    onMount(async () => {
        message = (await fetchGet('/auth/dashboard')).data;
    });

</script>
<h1>Dashboard</h1>
<p>{message}</p>