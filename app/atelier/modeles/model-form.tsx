"use client";
import {useActionState} from "react";
import {createModel,type ModelState} from "./actions";
const initial:ModelState={};
export default function ModelForm(){const [state,action,pending]=useActionState(createModel,initial);return <form action={action} className="clientForm">
<label>Nom du modèle *<input name="name" required minLength={2} maxLength={120} placeholder="Robe, costume, chemise…"/></label>
<label>Description<textarea name="description" rows={3} maxLength={1500}/></label>
<label>Prix de base (XAF)<input name="base_price" type="number" min="0" step="1" defaultValue="0"/></label>
{state.error&&<p className="formError">{state.error}</p>}{state.success&&<p className="formSuccess">{state.success}</p>}
<button className="primary" disabled={pending}>{pending?"Enregistrement…":"Ajouter le modèle"}</button></form>}
