import java.io.*;
import java.util.*;

public class Main {
    public static void main(String[] args) throws IOException {
        StreamTokenizer in = new StreamTokenizer(new BufferedInputStream(System.in));
        in.nextToken();
        int n = (int) in.nval;
        int[] pushed = new int[n], popped = new int[n];
        for (int i = 0; i < n; i++) { in.nextToken(); pushed[i] = (int) in.nval; }
        for (int i = 0; i < n; i++) { in.nextToken(); popped[i] = (int) in.nval; }
        int[] st = new int[n];
        int top = 0, j = 0;
        for (int x : pushed) {
            st[top++] = x;
            while (top > 0 && st[top - 1] == popped[j]) { top--; j++; }
        }
        System.out.println(j == n ? "YES" : "NO");
    }
}
