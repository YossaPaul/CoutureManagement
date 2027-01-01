"use server";
import {revalidatePath} from "next/cache";
import {createClient} from "@/lib/supabase/server";
export type FinanceState={error?:string;success?:string};
export async function recordPayment(_s:FinanceState,fd:FormData):Promise<FinanceState>{
 const orderId=String(fd.get("order_id")??""),amount=Number(fd.get("amount")),method=String(fd.get("method")??"cash");
 if(!orderId||!Number.isFinite(amount)||amount<=0||amount>100000000||!["cash","mobile_money","bank_transfer","card","other"].includes(method))return {error:"Vérifiez le montant et le moyen de paiement."};
 const supabase=await createClient();const {data:{user}}=await supabase.auth.getUser();if(!user)return {error:"Session expirée."};
 const {data:atelier}=await supabase.from("ateliers").select("id").order("created_at").limit(1).maybeSingle();if(!atelier)return {error:"Atelier introuvable."};
 const {data:order}=await supabase.from("orders").select("id,total_amount,deposit_amount").eq("id",orderId).eq("atelier_id",atelier.id).maybeSingle();
 if(!order)return {error:"Commande introuvable dans cet atelier."};
 const balance=Number(order.total_amount)-Number(order.deposit_amount);if(amount>balance)return {error:"Ce paiement dépasse le solde restant de la commande."};
 const {error}=await supabase.from("payments").insert({atelier_id:atelier.id,order_id:order.id,amount,method,status:"paid",paid_at:new Date().toISOString()});
 if(error)return {error:"Impossible d'enregistrer le paiement."};
 const {error:updateError}=await supabase.from("orders").update({deposit_amount:Number(order.deposit_amount)+amount}).eq("id",order.id).eq("atelier_id",atelier.id);
 if(updateError)return {error:"Paiement enregistré, mais le solde de la commande doit être actualisé."};
 revalidatePath("/atelier/finances");revalidatePath("/atelier/commandes");return {success:"Paiement enregistré."};
}
export async function recordExpense(_s:FinanceState,fd:FormData):Promise<FinanceState>{
 const label=String(fd.get("label")??"").trim(),category=String(fd.get("category")??"").trim(),amount=Number(fd.get("amount")),spentAt=String(fd.get("spent_at")??"");
 if(label.length<2||label.length>120||!Number.isFinite(amount)||amount<=0||amount>100000000)return {error:"Vérifiez le libellé et le montant de la dépense."};
 const supabase=await createClient();const {data:{user}}=await supabase.auth.getUser();if(!user)return {error:"Session expirée."};
 const {data:atelier}=await supabase.from("ateliers").select("id").order("created_at").limit(1).maybeSingle();if(!atelier)return {error:"Atelier introuvable."};
 const {error}=await supabase.from("expenses").insert({atelier_id:atelier.id,label,category:category||null,amount,spent_at:spentAt||new Date().toISOString().slice(0,10)});
 if(error)return {error:"Impossible d'enregistrer la dépense."};
 revalidatePath("/atelier/finances");return {success:"Dépense enregistrée."};
}
