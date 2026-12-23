import java.io.*;

public class Main {
    public static void main(String[] args) throws IOException {
        StreamTokenizer in = new StreamTokenizer(new BufferedInputStream(System.in));
        in.nextToken(); int n = (int) in.nval;
        int[] a = new int[n + 1];
        for (int i = 0; i <= n; i++) { in.nextToken(); a[i] = (int) in.nval; }
        int slow = a[0], fast = a[a[0]];
        while (slow != fast) { slow = a[slow]; fast = a[a[fast]]; }   // phase 1: meet inside the cycle
        slow = 0;                                                     // phase 2: restart at position 0
        while (slow != fast) { slow = a[slow]; fast = a[fast]; }      // meet at the cycle's entrance
        System.out.println(slow);
    }
}
