import java.io.*;
import java.util.*;

public class Main {
    public static void main(String[] args) throws IOException {
        StreamTokenizer in = new StreamTokenizer(new BufferedInputStream(System.in));
        in.nextToken(); int n = (int) in.nval;
        in.nextToken(); int k = (int) in.nval;
        PriorityQueue<Long> heap = new PriorityQueue<>();   // the k highest so far
        for (int i = 0; i < n; i++) {
            in.nextToken();
            heap.add((long) in.nval);
            if (heap.size() > k) heap.poll();               // drop the smallest
        }
        System.out.println(heap.peek());
    }
}
