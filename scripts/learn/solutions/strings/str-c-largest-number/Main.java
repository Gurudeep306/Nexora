import java.io.*;
import java.util.*;

public class Main {
    public static void main(String[] args) throws IOException {
        BufferedReader in = new BufferedReader(new InputStreamReader(System.in));
        int n = Integer.parseInt(in.readLine().trim());
        String[] v = in.readLine().trim().split("\\s+");
        Arrays.sort(v, (a, b) -> (b + a).compareTo(a + b));
        StringBuilder r = new StringBuilder();
        for (String x : v) r.append(x);
        System.out.println(r.charAt(0) == '0' ? "0" : r.toString());
    }
}
