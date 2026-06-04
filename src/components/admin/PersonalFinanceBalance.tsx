"use client";

import { useState, useEffect } from "react";
import { Wallet, Info, ArrowUpCircle, ArrowDownCircle, Beer, CheckCircle2 } from "lucide-react";
import { DataService } from "@/app/lib/data-service";
import { Transaction, UserAccount } from "@/app/lib/data-types";
import { createClient } from "@/utils/supabase/client";

export default function PersonalFinanceBalance() {
  const [balance, setBalance] = useState<number>(0);
  const [currentUser, setCurrentUser] = useState<UserAccount | null>(null);
  const [loading, setLoading] = useState(true);
  const supabase = createClient();

  const fetchUserAndCalculate = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;
    
    const email = user.email || "";
    const [users, transactions] = await Promise.all([
      DataService.getUsers(),
      DataService.getTransactions()
    ]);
    
    const userProfile = users.find(u => u.email === email);
    setCurrentUser(userProfile || null);

    const userName = userProfile?.name || email.split('@')[0];
    let calculatedBalance = 0;

    if (Array.isArray(transactions)) {
      transactions.forEach(t => {
        const amount = Math.abs(t.amount);
        const assignedTo = Array.isArray(t.assignedto) ? t.assignedto : [];
        const assignedCount = assignedTo.length;
        const isAssigned = assignedTo.includes(userName);
        const isCreator = t.createdby === email || t.createdby === userName;

        // 1. Privé voorschotten of ontvangsten (Creator)
        if (isCreator && !t.ispaidviabank) {
          if (t.type === 'uitgave' || t.type === 'kosten_leiding') {
            calculatedBalance += amount;
          } else if (t.type === 'inkomst' || t.type === 'teruggave_leiding') {
            calculatedBalance -= amount;
          }
        }

        // 2. Toegewezen aandeel in groepskosten (Assigned)
        if (isAssigned) {
          const share = assignedCount > 0 ? amount / assignedCount : 0;
          if (t.type === 'kosten_leiding') {
            calculatedBalance -= share;
          } else if (t.type === 'teruggave_leiding') {
            calculatedBalance += share;
          }
        }
      });
    }

    setBalance(calculatedBalance);
    setLoading(false);
  };

  useEffect(() => {
    fetchUserAndCalculate();

    const handleUpdate = () => fetchUserAndCalculate();
    window.addEventListener('finance-update', handleUpdate);
    window.addEventListener('branding-update', handleUpdate);

    return () => {
      window.removeEventListener('finance-update', handleUpdate);
      window.removeEventListener('branding-update', handleUpdate);
    };
  }, []);

  if (loading || !currentUser) return null;

  return (
    <div className="space-y-2 mb-4 mx-2">
      <div className="px-4 py-3 bg-orange-50 border border-orange-100 rounded-xl">
        <div className="flex items-center gap-2 mb-2">
          <Beer className="h-3 w-3 text-orange-600" />
          <span className="text-[10px] font-bold uppercase tracking-wider text-orange-800">Bakken Teller</span>
        </div>
        <div className="grid grid-cols-2 gap-2">
          <div className="flex flex-col">
            <span className="text-[9px] text-orange-700/70 font-medium">Moet zetten:</span>
            <span className={`text-sm font-bold ${ (currentUser.cratecount || 0) > 0 ? 'text-destructive' : 'text-orange-900'}`}>
              {currentUser.cratecount || 0}
            </span>
          </div>
          <div className="flex flex-col">
            <span className="text-[9px] text-orange-700/70 font-medium">Al gezet:</span>
            <div className="flex items-center gap-1 text-green-600 font-bold">
              <CheckCircle2 className="h-2.5 w-2.5" />
              <span className="text-sm">{currentUser.cratesset || 0}</span>
            </div>
          </div>
        </div>
      </div>

      <div className="px-4 py-3 bg-primary/5 rounded-xl border border-primary/10">
        <div className="flex items-center gap-2 mb-2">
          <Wallet className="h-3 w-3 text-primary" />
          <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Persoonlijke Balans</span>
        </div>
        
        <div className="space-y-1">
          {balance > 0 ? (
            <div className="flex flex-col">
              <span className="text-[10px] text-muted-foreground leading-tight">Te ontvangen:</span>
              <div className="flex items-center gap-1.5 text-green-600 font-bold">
                <ArrowUpCircle className="h-3 w-3" />
                <span className="text-sm">€ {balance.toFixed(2)}</span>
              </div>
            </div>
          ) : balance < 0 ? (
            <div className="flex flex-col">
              <span className="text-[10px] text-muted-foreground leading-tight">Verschuldigd:</span>
              <div className="flex items-center gap-1.5 text-destructive font-bold">
                <ArrowDownCircle className="h-3 w-3" />
                <span className="text-sm">€ {Math.abs(balance).toFixed(2)}</span>
              </div>
            </div>
          ) : (
            <div className="flex items-center gap-2 text-muted-foreground italic">
              <Info className="h-3 w-3" />
              <span className="text-[10px]">Alles is effen</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
