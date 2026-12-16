import { get } from 'svelte/store';
import { BASE_URL } from '../stores/environmentVariablesStore.js';

export async function fetchGet(endpoint) {
    const response = await fetch(get(BASE_URL) + endpoint, {
        credentials: 'include'
    });
    return await response.json();
}

export async function fetchPost(endpoint, body) {
    
    const response = await fetch(get(BASE_URL) + endpoint, {
        method: 'POST',
        credentials: 'include',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(body)

    });

    return await response.json();
}

export async function fetchPut(endpoint, body) {
    
    const response = await fetch(get(BASE_URL) + endpoint, {
        method: 'PUT',
        credentials: 'include',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(body)

    });

    return await response.json();
}

export async function fetchDelete(endpoint){

    const response = await fetch(get(BASE_URL) + endpoint, {
        method: 'DELETE',
        credentials: 'include'
    });

    return await response.json();
}