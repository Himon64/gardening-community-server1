const express = require('express');
const cors = require('cors');
require('dotenv').config()
const app = express();
const port = process.env.PORT || 3000;
const { MongoClient, ServerApiVersion, ObjectId } = require('mongodb');

app.use(cors());
app.use(express.json());



const uri = `mongodb+srv://${process.env.DB_GARDEN}:${process.env.DB_PASS}@cluster0.xudim0t.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0`;

// Create a MongoClient with a MongoClientOptions object to set the Stable API version
const client = new MongoClient(uri, {
    serverApi: {
        version: ServerApiVersion.v1,
        strict: true,
        deprecationErrors: true,
    }
});

async function run() {
    try {
        // await client.connect();

        const gardenerCollection = client.db('gardenerDB').collection('gardeners');
        const gardenCollection = client.db('gardenDB').collection('gardener');

        app.get('/gardeners-tips', async (req, res) => {
            const result = await gardenerCollection.find({id:'tips'}).toArray();
            res.send(result)
        })
        
        app.get('/gardeners', async (req, res) => {
            const result = await gardenerCollection.find({status:'Active'}).toArray();
            res.send(result)
        })

        app.get('/gardeners-both',async(req,res) => {
            const result = await gardenerCollection.find({status:{$in:['Active','Inactive']}}).toArray();
            res.send(result);
        })

        app.post('/gardeners', async (req, res) => { 
        const gardeners = req.body;
        const names = gardeners.map(g => g.name);
        const existingGardeners = await gardenerCollection.find({ name: { $in: names } }).toArray();
        const existingNames = existingGardeners.map(g => g.name);
        const newGardeners = gardeners.filter(g => !existingNames.includes(g.name));
        if (newGardeners.length === 0)   return res.status(200).json({ message: "সব gardener ইতিমধ্যেই আছে", success: false });
        const result = await gardenerCollection.insertMany(newGardeners);
        res.send(result);
        })




        app.get('/gardener', async (req, res) => {
            const result = await gardenCollection.find({ availability: 'public' }).toArray();
            res.send(result);
        })

        app.get('/gardener-both', async (req, res) => {
            const result = await gardenCollection.find({
                availability: { $in: ['public', 'hidden'] }
            }).toArray();
            res.send(result);
        });
        app.get('/gardener-both/:id', async (req, res) => {
            const{id} = req.params;
            const query = {_id:new ObjectId(id)};
            const result = await gardenCollection.findOne(query);
            res.send(result);
        });

        app.get('/gardener/:id', async (req, res) => {
            const { id } = req.params;
            const query = { _id: new ObjectId(id) };
            const result = await gardenCollection.findOne(query);
            res.send(result);
        })

        app.post('/gardener', async (req, res) => {
            const result = await gardenCollection.insertOne(req.body);
            res.send(result);
        })

        app.patch('/gardener-both/:id',async(req,res) => {
            const{userEmail,title,plantType,difficulty,description,image,category,availability} = req.body;
            const filter = {userEmail:userEmail};
            const updatedDoc = {
                $set:{
                    title,plantType,difficulty,description,image,category,availability
                }
            };
            const result = await gardenCollection.updateOne(filter,updatedDoc);
            res.send(result);
            
        })

        app.delete('/gardener-both/:id',async(req,res) => {
            const{id} = req.params;
            const query = {_id: new ObjectId(id)};
            const result = await gardenCollection.deleteOne(query);
            res.send(result);
        })

        // Send a ping to confirm a successful connection
        await client.db("admin").command({ ping: 1 });
        console.log("Pinged your deployment. You successfully connected to MongoDB!");
    } finally {
        // Ensures that the client will close when you finish/error
        // await client.close();
    }
}
run().catch(console.dir);


app.get('/', (req, res) => {
    res.send('Hello world')
})

app.listen(port, () => {
    console.log(`Example app listening on port ${port}`)
})