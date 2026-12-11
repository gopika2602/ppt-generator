import type { Project } from '../types';
import { supabase } from './supabase';
const DB='worship-studio',STORE='projects';
let storageUserId: string | null = null;
export function setStorageUser(userId?: string | null){storageUserId=userId||null}
function openDB():Promise<IDBDatabase>{return new Promise((resolve,reject)=>{const req=indexedDB.open(DB,1);req.onupgradeneeded=()=>req.result.createObjectStore(STORE,{keyPath:'id'});req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error)})}
function readLocalProjects():Promise<Project[]>{return openDB().then(db=>new Promise((resolve,reject)=>{const r=db.transaction(STORE).objectStore(STORE).getAll();r.onsuccess=()=>resolve(r.result as Project[]);r.onerror=()=>reject(r.error)}))}
function requireAccount():string{if(!supabase||!storageUserId)throw new Error('Sign in to access your private presentations.');return storageUserId}
export async function guestProjects():Promise<Project[]>{return readLocalProjects()}
export async function allProjects():Promise<Project[]>{const owner=requireAccount();const {data,error}=await supabase!.from('saved_songs').select('song_document').eq('user_id',owner).order('updated_at',{ascending:false});if(error)throw error;if(storageUserId!==owner)return [];return (data||[]).map(row=>row.song_document as Project)}
export async function saveProject(p:Project, ownerId=storageUserId){const owner=requireAccount();if(!ownerId||owner!==ownerId)throw new Error('The signed-in account changed before this save completed. Please try again.');const {error}=await supabase!.from('saved_songs').upsert({id:p.id,user_id:ownerId,title:p.title,song_document:p,updated_at:p.updatedAt},{onConflict:'id'});if(error)throw error;if(storageUserId!==owner)throw new Error('The signed-in account changed while saving. Refresh your library.')}
export async function deleteProject(id:string){const owner=requireAccount();const {error}=await supabase!.from('saved_songs').delete().eq('id',id).eq('user_id',owner);if(error)throw error;if(storageUserId!==owner)throw new Error('The signed-in account changed while deleting this project. Refresh the library.')}
