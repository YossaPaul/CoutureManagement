"use server";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
export type ModelState={error?:string;success?:string};
export async function createModel(_state:ModelState,fd:FormData):Promise<ModelState>{
 const name=String(fd.get("name")??"").trim(),description=String(fd.get("description")??"").trim(),price=Number(fd.get("base_price")||0);
 if(name.length<2||name.length>120||!Number.isFinite(price)||price<0||price>100000000) return {error:"Vérifiez le nom et le prix du modèle."};
 const supabase=await createClient(); const {data:{user}}=await supabase.auth.getUser(); if(!user)return {error:"Session expirée."};
 const {data:atelier}=await supabase.from("ateliers").select("id").order("created_at").limit(1).maybeSingle(); if(!atelier)return {error:"Atelier introuvable."};
 const {error}=await supabase.from("models").insert({atelier_id:atelier.id,name,description:description||null,base_price:price});
 if(error)return {error:"Impossible d'enregistrer le modèle."};
 revalidatePath("/atelier/modeles"); return {success:"Modèle ajouté."};
}
