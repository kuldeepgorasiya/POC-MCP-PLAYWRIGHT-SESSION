import React from 'react'; export default function UserDetails({ user }:{ user:any }){ return <div><h3>User</h3><pre>{JSON.stringify(user,null,2)}</pre></div>; }
