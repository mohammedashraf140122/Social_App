- graphql >> APIs
- socket.io >> APIs >> realtime
- firebase >> database + notifications
- posts
    - like (add reaction)
    - delete post
- comments
    - like (add reaction)
    - add reply
    - delete comment
- chat
- add friend request
- accept request
- decline request
- block user

----------------------------------------

- refactor cloudinary >> file [disk ,memory]
- upload files locally
- SOLID >> class parent


- upload profile pic
- delete profile pic
- get uploaded files
- cache implement set [data structure] (add , rm , get value ,get all set )
- pre signer

- graphql APIs


- steps for start socket.io connection

1. connection BE
2. connection FE - get user profile - get user friends - get user groups
3. check connection FE → BE → reserved event connection
4. integrate cacheProvider to add socketIds to loginUser >> cache {"sokectIdsKa3bora":[id1,id2,id3,id4]}
5. for discounted unset (remove) socketId from cache
6. chat model , message model , groups

---------------------------

[//]: # (next session) >> 1-6
// 20 >> 30

1. how to register custom events >> [send message - success message - send group message ]
2. how to send message realtime + save it into DB
3. display chat
4. how to send message to group

-------------------------------
lib - pkg